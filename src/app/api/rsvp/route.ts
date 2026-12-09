
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { verifyRSVPToken } from "@/app/lib/rsvp-token";

const rsvpSchema = z.object({
  accessToken: z.string().min(1),
  attendance: z.enum(["yes", "no"]),
  message: z.string().trim().max(2000).optional().default(""),
});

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

    const { accessToken, attendance, message } = validation.data;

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

    // Lưu hoặc cập nhật xác nhận
    const { error } = await supabaseAdmin
      .from("rsvps")
      .upsert(
        {
          guest_id: payload.guestId,
          attendance,
          message: message || null,
        },
        {
          onConflict: "guest_id",
        }
      );

    if (error) {
      console.error("RSVP database error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Không thể lưu xác nhận. Vui lòng thử lại.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Cảm ơn bạn đã phản hồi lời mời!",
    });

  } catch (error) {
    console.error("RSVP API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Đã xảy ra lỗi hệ thống.",
      },
      { status: 500 }
    );
  }
}
