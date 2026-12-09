
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { createRSVPToken } from "@/app/lib/rsvp-token";

const emailSchema = z.object({
  email: z.string().trim().email().max(254),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = emailSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Email không hợp lệ." },
        { status: 400 }
      );
    }

    const email = validation.data.email.toLowerCase();

    const { data: guest, error } = await supabaseAdmin
      .from("guests")
      .select("id, full_name")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      console.error("Guest lookup error:", error);

      return NextResponse.json(
        { success: false, message: "Có lỗi xảy ra. Vui lòng thử lại." },
        { status: 500 }
      );
    }

    if (!guest) {
      return NextResponse.json(
        {
          success: false,
          message: "Email chưa có trong danh sách khách mời.",
        },
        { status: 404 }
      );
    }

    const accessToken = createRSVPToken(guest.id);

    return NextResponse.json({
      success: true,
      guest: {
        id: guest.id,
        fullName: guest.full_name,
      },
      accessToken,
    });

  } catch (error) {
    console.error("Lookup API error:", error);

    return NextResponse.json(
      { success: false, message: "Lỗi hệ thống." },
      { status: 500 }
    );
  }
}
