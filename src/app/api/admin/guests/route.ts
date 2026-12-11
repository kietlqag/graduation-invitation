import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasAdminSession } from "@/app/lib/admin/auth";
import { supabaseAdmin } from "@/app/lib/supabase/admin";

const guestSchema = z.object({
  fullName: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(254),
});

export async function GET(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabaseAdmin
    .from("guests")
    .select("id, full_name, email, invitation_email_sent, rsvps(message, attendance, updated_at)")
    .order("full_name", { ascending: true });

  if (error) {
    console.error("Admin guest list error:", error);
    return NextResponse.json({ message: "Không thể tải danh sách khách mời." }, { status: 500 });
  }

  return NextResponse.json({ guests: data ?? [] });
}

export async function POST(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = guestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Vui lòng nhập tên và email hợp lệ." }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("guests")
    .insert({ full_name: parsed.data.fullName, email: parsed.data.email.toLowerCase(), invitation_email_sent: false })
    .select("id, full_name, email")
    .single();

  if (error) {
    console.error("Admin guest insert error:", error);
    const duplicate = error.code === "23505";
    const message = duplicate
      ? "Email này đã có trong danh sách."
      : error.code === "23502"
        ? `Thiếu dữ liệu bắt buộc trong bảng khách mời (${error.details || error.message}).`
        : `Không thể thêm khách mời: ${error.message}`;
    return NextResponse.json({ message }, { status: duplicate ? 409 : 500 });
  }
  return NextResponse.json({ guest: data }, { status: 201 });
}


export async function PATCH(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string" || typeof body.invitationEmailSent !== "boolean") {
    return NextResponse.json({ message: "Dữ liệu đánh dấu email không hợp lệ." }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("guests")
    .update({ invitation_email_sent: body.invitationEmailSent })
    .eq("id", body.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Admin invitation email update error:", error);
    return NextResponse.json({ message: "Không thể cập nhật trạng thái gửi email." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
export async function DELETE(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ message: "Thiếu mã khách mời." }, { status: 400 });

  const { error } = await supabaseAdmin.from("guests").delete().eq("id", id);
  if (error) {
    console.error("Admin guest delete error:", error);
    return NextResponse.json({ message: "Không thể xóa khách mời. Kiểm tra dữ liệu phản hồi liên quan." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
