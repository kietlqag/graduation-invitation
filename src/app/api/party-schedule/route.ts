import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { verifyRSVPToken } from "@/app/lib/rsvp-token";

export async function GET(request: NextRequest) {
  const accessToken = new URL(request.url).searchParams.get("accessToken") ?? "";
  const payload = verifyRSVPToken(accessToken);
  if (!payload) return NextResponse.json({ success: false, message: "Phiên làm việc không hợp lệ hoặc đã hết hạn." }, { status: 401 });

  let { data, error } = await supabaseAdmin
    .from("party_schedule_slot_guests")
    .select("slot:party_schedule_slots(id, title, date, start_time, end_time, location, map_url, details)")
    .eq("guest_id", payload.guestId);
  if (error?.code === "42703" && error.message.includes("map_url")) {
    const fallback = await supabaseAdmin
      .from("party_schedule_slot_guests")
      .select("slot:party_schedule_slots(id, title, date, start_time, end_time, location, details)")
      .eq("guest_id", payload.guestId);
    data = fallback.data?.map(({ slot }) => ({
      slot: Array.isArray(slot) ? slot.map((item) => ({ ...item, map_url: "" })) : slot ? { ...slot, map_url: "" } : slot,
    })) ?? null;
    error = fallback.error;
  }
  if (error) {
    console.error("Guest party schedule lookup error:", error);
    return NextResponse.json({ success: false, message: "Không thể tải lịch tiệc." }, { status: 500 });
  }
  const slotIds = (data ?? []).map((item) => {
    const related = item.slot as unknown as { id: string } | { id: string }[] | null;
    return Array.isArray(related) ? related[0]?.id : related?.id;
  }).filter((id): id is string => Boolean(id));
  let choices: Record<string, boolean> = {};
  if (slotIds.length) {
    const { data: responses, error: responseError } = await supabaseAdmin.from("party_schedule_responses").select("slot_id, attending").eq("guest_id", payload.guestId).in("slot_id", slotIds);
    if (responseError) {
      console.error("Guest party schedule response lookup error:", responseError);
      return NextResponse.json({ success: false, message: "Không thể tải phản hồi lịch tiệc." }, { status: 500 });
    }
    choices = Object.fromEntries((responses ?? []).map((response) => [response.slot_id, response.attending]));
  }
  const { data: overallResponse, error: overallError } = await supabaseAdmin.from("party_schedule_guest_responses").select("not_attending_any").eq("guest_id", payload.guestId).maybeSingle();
  if (overallError) {
    console.error("Guest party overall response lookup error:", overallError);
    return NextResponse.json({ success: false, message: "Không thể tải phản hồi tiệc." }, { status: 500 });
  }
  const slots = (data ?? []).map(({ slot }) => {
    const related = slot as unknown as Record<string, unknown> | Record<string, unknown>[] | null;
    return Array.isArray(related) ? related[0] : related;
  }).filter(Boolean);
  return NextResponse.json({ success: true, slots, choices, notAttendingAny: overallResponse?.not_attending_any ?? false });
}

const responseSchema = z.object({ accessToken: z.string().min(1), slotId: z.string().uuid(), attending: z.boolean() });

export async function POST(request: NextRequest) {
  const parsed = responseSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Phản hồi không hợp lệ." }, { status: 400 });
  const payload = verifyRSVPToken(parsed.data.accessToken);
  if (!payload) return NextResponse.json({ success: false, message: "Phiên làm việc không hợp lệ hoặc đã hết hạn." }, { status: 401 });

  const { data: invitation, error: invitationError } = await supabaseAdmin.from("party_schedule_slot_guests").select("slot_id").eq("slot_id", parsed.data.slotId).eq("guest_id", payload.guestId).maybeSingle();
  if (invitationError || !invitation) return NextResponse.json({ success: false, message: "Bạn không được mời chọn khung giờ này." }, { status: 403 });

  if (parsed.data.attending) {
    const { error } = await supabaseAdmin.from("party_schedule_responses").upsert({ slot_id: parsed.data.slotId, guest_id: payload.guestId, attending: true, updated_at: new Date().toISOString() }, { onConflict: "slot_id,guest_id" });
    if (error) {
      console.error("Guest party schedule response save error:", error);
      return NextResponse.json({ success: false, message: "Không thể lưu lựa chọn của bạn." }, { status: 500 });
    }
    const { error: overallError } = await supabaseAdmin.from("party_schedule_guest_responses").upsert({ guest_id: payload.guestId, not_attending_any: false, updated_at: new Date().toISOString() }, { onConflict: "guest_id" });
    if (overallError) {
      console.error("Guest party overall response reset error:", overallError);
      return NextResponse.json({ success: false, message: "Không thể cập nhật phản hồi tiệc." }, { status: 500 });
    }
  } else {
    const { error } = await supabaseAdmin.from("party_schedule_responses").delete().eq("slot_id", parsed.data.slotId).eq("guest_id", payload.guestId);
    if (error) {
      console.error("Guest party schedule response delete error:", error);
      return NextResponse.json({ success: false, message: "Không thể bỏ xác nhận của bạn." }, { status: 500 });
    }
  }
  return NextResponse.json({ success: true });
}

const noPartySchema = z.object({ accessToken: z.string().min(1), notAttendingAny: z.boolean() });

export async function PATCH(request: NextRequest) {
  const parsed = noPartySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Phản hồi không hợp lệ." }, { status: 400 });
  const payload = verifyRSVPToken(parsed.data.accessToken);
  if (!payload) return NextResponse.json({ success: false, message: "Phiên làm việc không hợp lệ hoặc đã hết hạn." }, { status: 401 });

  if (parsed.data.notAttendingAny) {
    const { data: invitations, error: invitationError } = await supabaseAdmin.from("party_schedule_slot_guests").select("slot_id").eq("guest_id", payload.guestId);
    if (invitationError) {
      console.error("Guest party invitations lookup error:", invitationError);
      return NextResponse.json({ success: false, message: "Không thể cập nhật phản hồi tiệc." }, { status: 500 });
    }
    const slotIds = (invitations ?? []).map((item) => item.slot_id);
    if (slotIds.length) {
      const { error } = await supabaseAdmin.from("party_schedule_responses").delete().eq("guest_id", payload.guestId).in("slot_id", slotIds);
      if (error) {
        console.error("Guest party responses clear error:", error);
        return NextResponse.json({ success: false, message: "Không thể cập nhật phản hồi tiệc." }, { status: 500 });
      }
    }
  }
  const { error: overallError } = await supabaseAdmin.from("party_schedule_guest_responses").upsert({ guest_id: payload.guestId, not_attending_any: parsed.data.notAttendingAny, updated_at: new Date().toISOString() }, { onConflict: "guest_id" });
  if (overallError) {
    console.error("Guest party overall response save error:", overallError);
    return NextResponse.json({ success: false, message: "Không thể lưu phản hồi không tham gia." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
