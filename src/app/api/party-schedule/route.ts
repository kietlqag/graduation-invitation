import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { verifyRSVPToken } from "@/app/lib/rsvp-token";

export async function GET(request: NextRequest) {
  const accessToken = new URL(request.url).searchParams.get("accessToken") ?? "";
  const payload = verifyRSVPToken(accessToken);
  if (!payload) return NextResponse.json({ success: false, message: "Phiên làm việc không hợp lệ hoặc đã hết hạn." }, { status: 401 });

  const { data, error } = await supabaseAdmin
    .from("party_schedule_slot_guests")
    .select("slot:party_schedule_slots(id, title, date, start_time, end_time, location, details)")
    .eq("guest_id", payload.guestId);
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
  const slots = (data ?? []).map(({ slot }) => {
    const related = slot as unknown as Record<string, unknown> | Record<string, unknown>[] | null;
    return Array.isArray(related) ? related[0] : related;
  }).filter(Boolean);
  return NextResponse.json({ success: true, slots, choices });
}

const responseSchema = z.object({ accessToken: z.string().min(1), slotId: z.string().uuid(), attending: z.boolean() });

export async function POST(request: NextRequest) {
  const parsed = responseSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Phản hồi không hợp lệ." }, { status: 400 });
  const payload = verifyRSVPToken(parsed.data.accessToken);
  if (!payload) return NextResponse.json({ success: false, message: "Phiên làm việc không hợp lệ hoặc đã hết hạn." }, { status: 401 });

  const { data: invitation, error: invitationError } = await supabaseAdmin.from("party_schedule_slot_guests").select("slot_id").eq("slot_id", parsed.data.slotId).eq("guest_id", payload.guestId).maybeSingle();
  if (invitationError || !invitation) return NextResponse.json({ success: false, message: "Bạn không được mời chọn khung giờ này." }, { status: 403 });

  const { error } = await supabaseAdmin.from("party_schedule_responses").upsert({ slot_id: parsed.data.slotId, guest_id: payload.guestId, attending: parsed.data.attending, updated_at: new Date().toISOString() }, { onConflict: "slot_id,guest_id" });
  if (error) {
    console.error("Guest party schedule response save error:", error);
    return NextResponse.json({ success: false, message: "Không thể lưu lựa chọn của bạn." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
