import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasAdminSession } from "@/app/lib/admin/auth";
import { supabaseAdmin } from "@/app/lib/supabase/admin";

const folderSchema = z.object({
  name: z.string().trim().min(1).max(160),
  driveUrl: z.string().trim().url().max(2000).refine((value) => {
    const host = new URL(value).hostname.toLowerCase();
    return host === "drive.google.com" || host === "docs.google.com";
  }, "Hãy nhập link Google Drive hợp lệ."),
  guestIds: z.array(z.string().uuid()).max(1000),
});

export async function GET(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabaseAdmin
    .from("moment_folders")
    .select("id, name, drive_url, created_at, moment_folder_guests(guest_id, guest:guests(id, full_name, email))")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Admin moments list error:", error);
    return NextResponse.json({ message: "Không thể tải thư mục Khoảnh khắc. Hãy chạy supabase/moments.sql trước." }, { status: 500 });
  }
  const folders = (data ?? []).map(({ moment_folder_guests, ...folder }) => {
    const entries = moment_folder_guests as unknown as { guest_id: string; guest: { id: string; full_name: string; email: string } | null }[];
    return { ...folder, guest_ids: entries.map((entry) => entry.guest_id), guests: entries.map((entry) => entry.guest).filter(Boolean) };
  });
  return NextResponse.json({ folders });
}

async function saveAudience(folderId: string, guestIds: string[]) {
  const { data: current, error: lookupError } = await supabaseAdmin.from("moment_folder_guests").select("guest_id").eq("folder_id", folderId);
  if (lookupError) return lookupError;
  const currentIds = new Set((current ?? []).map((row) => row.guest_id));
  const nextIds = new Set(guestIds);
  const removed = [...currentIds].filter((id) => !nextIds.has(id));
  const added = [...nextIds].filter((id) => !currentIds.has(id));
  if (removed.length) {
    const { error } = await supabaseAdmin.from("moment_folder_guests").delete().eq("folder_id", folderId).in("guest_id", removed);
    if (error) return error;
  }
  if (added.length) {
    const { error } = await supabaseAdmin.from("moment_folder_guests").insert(added.map((guest_id) => ({ folder_id: folderId, guest_id })));
    if (error) return error;
  }
  return null;
}

export async function POST(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const parsed = folderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message || "Thông tin thư mục không hợp lệ." }, { status: 400 });
  const { data, error } = await supabaseAdmin.from("moment_folders").insert({ name: parsed.data.name, drive_url: parsed.data.driveUrl }).select("id").single();
  if (error || !data) {
    console.error("Admin moment folder insert error:", error);
    return NextResponse.json({ message: "Không thể tạo thư mục Khoảnh khắc." }, { status: 500 });
  }
  const audienceError = await saveAudience(data.id, parsed.data.guestIds);
  if (audienceError) {
    console.error("Admin moment folder audience insert error:", audienceError);
    await supabaseAdmin.from("moment_folders").delete().eq("id", data.id);
    return NextResponse.json({ message: "Không thể lưu quyền xem thư mục." }, { status: 400 });
  }
  return NextResponse.json({ success: true, id: data.id }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string") return NextResponse.json({ message: "Thiếu mã thư mục." }, { status: 400 });
  const parsed = folderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message || "Thông tin thư mục không hợp lệ." }, { status: 400 });
  const { data, error } = await supabaseAdmin.from("moment_folders").update({ name: parsed.data.name, drive_url: parsed.data.driveUrl }).eq("id", body.id).select("id").maybeSingle();
  if (error || !data) return NextResponse.json({ message: "Không thể cập nhật thư mục." }, { status: 500 });
  const audienceError = await saveAudience(body.id, parsed.data.guestIds);
  if (audienceError) return NextResponse.json({ message: "Không thể cập nhật quyền xem thư mục." }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ message: "Thiếu mã thư mục." }, { status: 400 });
  const { error } = await supabaseAdmin.from("moment_folders").delete().eq("id", id);
  if (error) return NextResponse.json({ message: "Không thể xóa thư mục." }, { status: 500 });
  return NextResponse.json({ success: true });
}
