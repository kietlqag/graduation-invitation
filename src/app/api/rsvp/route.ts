
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { verifyRSVPToken } from "@/app/lib/rsvp-token";

const rsvpSchema = z.object({
  accessToken: z.string().min(1),
  message: z.string().trim().max(5000).optional().default(""),
});


export async function GET(request: NextRequest) {
  const accessToken = new URL(request.url).searchParams.get("accessToken") ?? "";
  const payload = verifyRSVPToken(accessToken);

  if (!payload) {
    return NextResponse.json(
      { success: false, message: "Phiên làm việc không hợp lệ hoặc đã hết hạn." },
      { status: 401 }
    );
  }

  const { data: rsvp, error } = await supabaseAdmin
    .from("rsvps")
    .select("message, updated_at")
    .eq("guest_id", payload.guestId)
    .maybeSingle();

  if (error) {
    console.error("RSVP lookup error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể tải lời nhắn." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, message: rsvp?.message ?? null, savedAt: rsvp?.updated_at ?? null });
}
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = rsvpSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Thông tin xác nhận không hợp lệ.",
        },
        { status: 400 }
      );
    }

    const { accessToken, message } = validation.data;

    // Kiểm tra token
    const payload = verifyRSVPToken(accessToken);

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: "Phiên làm việc không hợp lệ hoặc đã hết hạn.",
        },
        { status: 401 }
      );
    }

    // Kiểm tra khách mời còn tồn tại
    const { data: guest, error: guestError } = await supabaseAdmin
      .from("guests")
      .select("id")
      .eq("id", payload.guestId)
      .maybeSingle();

    if (guestError || !guest) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy thông tin khách mời.",
        },
        { status: 404 }
      );
    }

    const savedAt = new Date().toISOString();
    const { error } = await supabaseAdmin
      .from("rsvps")
      .upsert({ guest_id: payload.guestId, message: message || null, updated_at: savedAt }, { onConflict: "guest_id" });

    if (error) {
      console.error("RSVP message save error:", error);
      return NextResponse.json(
        { success: false, message: "Không thể lưu lời nhắn. Vui lòng thử lại." },
        { status: 500 }
      );
    }
    return NextResponse.json({
      success: true,
      savedAt,
      message: "Cảm ơn bạn đã phản hồi lời mời!",
    });

  } catch (error) {
    console.error("RSVP API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể lưu lời nhắn. Vui lòng thử lại.",
      },
      { status: 500 }
    );
  }
}
