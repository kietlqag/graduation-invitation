import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { verifyRSVPToken } from "@/app/lib/rsvp-token";

export async function GET(request: NextRequest) {
  const token = new URL(request.url).searchParams.get("accessToken") ?? "";
  const payload = verifyRSVPToken(token);
  if (!payload) return NextResponse.json({ success: false, message: "Phiên làm việc không hợp lệ hoặc đã hết hạn." }, { status: 401 });
  const { data, error } = await supabaseAdmin
    .from("moment_folder_guests")
    .select("folder:moment_folders(id, name, drive_url)")
    .eq("guest_id", payload.guestId);
  if (error) {
    console.error("Guest moments lookup error:", error);
    return NextResponse.json({ success: false, message: "Không thể tải Khoảnh khắc." }, { status: 500 });
  }
  const folders = (data ?? []).map((row) => Array.isArray(row.folder) ? row.folder[0] : row.folder).filter(Boolean);
  return NextResponse.json({ success: true, folders });
}
