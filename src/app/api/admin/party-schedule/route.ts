import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasAdminSession } from "@/app/lib/admin/auth";
import { supabaseAdmin } from "@/app/lib/supabase/admin";

const slotSchema = z.object({
  title: z.string().trim().min(1).max(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}$/),
  location: z.string().trim().min(1).max(300),
  map_url: z.string().trim().max(2000).refine((value) => !value || /^https?:\/\//i.test(value), "Link bản đồ phải bắt đầu bằng http:// hoặc https://.").or(z.literal("")).default(""),
  details: z.string().trim().max(2000).default(""),
  guest_ids: z.array(z.string().uuid()).max(1000),
}).refine((value) => value.end_time > value.start_time, { message: "Giờ kết thúc phải sau giờ bắt đầu.", path: ["end_time"] });

export async function GET(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  let [{ data, error }, { data: noPartyRows, error: noPartyError }] = await Promise.all([
    supabaseAdmin.from("party_schedule_slots").select("id, title, date, start_time, end_time, location, map_url, details, party_schedule_slot_guests(guest_id, guest:guests(id, full_name, email), party_schedule_responses(attending))").order("date").order("start_time"),
    supabaseAdmin.from("party_schedule_guest_responses").select("guest:guests(id, full_name, email)").eq("not_attending_any", true),
  ]);
  if (error?.code === "42703" && error.message.includes("map_url")) {
    const fallback = await supabaseAdmin.from("party_schedule_slots").select("id, title, date, start_time, end_time, location, details, party_schedule_slot_guests(guest_id, guest:guests(id, full_name, email), party_schedule_responses(attending))").order("date").order("start_time");
    data = fallback.data?.map((slot) => ({ ...slot, map_url: "" })) ?? null;
    error = fallback.error;
  }
  if (error || noPartyError) {
    console.error("Admin party schedule list error:", error || noPartyError);
    return NextResponse.json({ message: "Không thể tải lịch tiệc. Hãy chạy migration SQL party_schedule.sql trong thư mục supabase." }, { status: 500 });
  }
  const slots = (data ?? []).map(({ party_schedule_slot_guests, ...slot }) => {
    const invitations = party_schedule_slot_guests as unknown as { guest_id: string; guest: { id: string; full_name: string; email: string } | null; party_schedule_responses: { attending: boolean }[] | { attending: boolean } | null }[];
    return {
      ...slot,
      guest_ids: invitations.map((item) => item.guest_id),
      invited_guests: invitations.map((item) => {
        const response = Array.isArray(item.party_schedule_responses) ? item.party_schedule_responses[0] : item.party_schedule_responses;
        return { ...(item.guest ?? { id: item.guest_id, full_name: "Khách mời", email: "" }), attending: response?.attending ?? null };
      }),
    };
  });
  const noPartyGuests = (noPartyRows ?? []).map((item) => Array.isArray(item.guest) ? item.guest[0] : item.guest).filter(Boolean);
  return NextResponse.json({ slots, noPartyGuests });
}

export async function POST(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const parsed = slotSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message || "Thông tin khung giờ không hợp lệ." }, { status: 400 });

  const { guest_ids, map_url, ...slotFields } = parsed.data;
  const slot = { ...slotFields, ...(map_url ? { map_url } : {}) };
  const { data, error } = await supabaseAdmin.from("party_schedule_slots").insert(slot).select("id").single();
  if (error || !data) {
    console.error("Admin party schedule insert error:", error);
    return NextResponse.json({ message: "Không thể lưu khung giờ tiệc. Hãy chạy migration SQL party_schedule.sql trong thư mục supabase." }, { status: 500 });
  }
  if (guest_ids.length) {
    const { error: audienceError } = await supabaseAdmin.from("party_schedule_slot_guests").insert(guest_ids.map((guest_id) => ({ slot_id: data.id, guest_id })));
    if (audienceError) {
      console.error("Admin party schedule audience insert error:", audienceError);
      await supabaseAdmin.from("party_schedule_slots").delete().eq("id", data.id);
      return NextResponse.json({ message: "Không thể lưu danh sách khách được mời vào buổi tiệc." }, { status: 400 });
    }
  }
  return NextResponse.json({ success: true, id: data.id }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string") return NextResponse.json({ message: "Thiếu mã khung giờ." }, { status: 400 });
  const parsed = slotSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message || "Thông tin khung giờ không hợp lệ." }, { status: 400 });

  const { guest_ids, map_url, ...slotFields } = parsed.data;
  const slot = { ...slotFields, ...(map_url ? { map_url } : {}) };
  const { data, error } = await supabaseAdmin.from("party_schedule_slots").update(slot).eq("id", body.id).select("id").maybeSingle();
  if (error || !data) {
    console.error("Admin party schedule update error:", error);
    return NextResponse.json({ message: "Không thể cập nhật khung giờ tiệc." }, { status: 500 });
  }

  const { data: currentAudience, error: currentAudienceError } = await supabaseAdmin
    .from("party_schedule_slot_guests")
    .select("guest_id")
    .eq("slot_id", body.id);
  if (currentAudienceError) {
    console.error("Admin party schedule audience lookup error:", currentAudienceError);
    return NextResponse.json({ message: "Không thể tải danh sách khách được mời." }, { status: 500 });
  }

  const currentIds = new Set((currentAudience ?? []).map((item) => item.guest_id));
  const nextIds = new Set(guest_ids);
  const removedIds = [...currentIds].filter((id) => !nextIds.has(id));
  const addedIds = [...nextIds].filter((id) => !currentIds.has(id));

  if (removedIds.length) {
    const { error: deleteAudienceError } = await supabaseAdmin
      .from("party_schedule_slot_guests")
      .delete()
      .eq("slot_id", body.id)
      .in("guest_id", removedIds);
    if (deleteAudienceError) {
      console.error("Admin party schedule audience removal error:", deleteAudienceError);
      return NextResponse.json({ message: "Không thể cập nhật danh sách khách được mời." }, { status: 500 });
    }
  }
  if (addedIds.length) {
    const { error: insertAudienceError } = await supabaseAdmin.from("party_schedule_slot_guests").insert(addedIds.map((guest_id) => ({ slot_id: body.id, guest_id })));
    if (insertAudienceError) {
      console.error("Admin party schedule audience addition error:", insertAudienceError);
      return NextResponse.json({ message: "Không thể cập nhật danh sách khách được mời." }, { status: 400 });
    }
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ message: "Thiếu mã khung giờ." }, { status: 400 });
  const { error } = await supabaseAdmin.from("party_schedule_slots").delete().eq("id", id);
  if (error) {
    console.error("Admin party schedule delete error:", error);
    return NextResponse.json({ message: "Không thể xóa khung giờ tiệc." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
