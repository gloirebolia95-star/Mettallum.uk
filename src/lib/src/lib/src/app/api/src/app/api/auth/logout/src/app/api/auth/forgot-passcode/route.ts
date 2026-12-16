import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  try {
    const { username } = await req.json();
    const cleanUser = String(username || "").trim().toLowerCase();

    if (!cleanUser) {
      return NextResponse.json(
        { error: "Username is required." },
        { status: 400 }
      );
    }

    const { data: user } = await supabaseAdmin
      .from("portal_users")
      .select("username")
      .eq("username", cleanUser)
      .single();

    if (!user) {
      return NextResponse.json(
        { error: "Account not found." },
        { status: 404 }
      );
    }

    const resetCode = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 15).toISOString();

    const { error } = await supabaseAdmin
      .from("portal_users")
      .update({ reset_code: resetCode, reset_expires_at: expiresAt })
      .eq("username", cleanUser);

    if (error) {
      return NextResponse.json(
        { error: "Failed to issue reset code." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Reset code generated (valid for 15 minutes).",
      resetCode,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process forgot passcode request." },
      { status: 500 }
    );
  }
}
