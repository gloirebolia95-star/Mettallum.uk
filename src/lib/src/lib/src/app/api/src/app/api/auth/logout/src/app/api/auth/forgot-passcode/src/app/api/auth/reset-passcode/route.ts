import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { hashPasscode } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { username, resetCode, newPasscode } = await req.json();
    const cleanUser = String(username || "").trim().toLowerCase();
    const code = String(resetCode || "").trim();
    const nextPass = String(newPasscode || "");

    if (!cleanUser || !code || nextPass.length < 4) {
      return NextResponse.json(
        { error: "Username, reset code, and a passcode (min 4 chars) are required." },
        { status: 400 }
      );
    }

    const { data: user, error } = await supabaseAdmin
      .from("portal_users")
      .select("username, reset_code, reset_expires_at")
      .eq("username", cleanUser)
      .single();

    if (error || !user || !user.reset_code || user.reset_code !== code) {
      return NextResponse.json(
        { error: "Invalid username or reset code." },
        { status: 400 }
      );
    }

    if (
      user.reset_expires_at &&
      new Date(user.reset_expires_at).getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: "Reset code has expired. Request a new one." },
        { status: 400 }
      );
    }

    const passcodeHash = hashPasscode(nextPass);

    const { error: updateError } = await supabaseAdmin
      .from("portal_users")
      .update({
        passcode_hash: passcodeHash,
        reset_code: null,
        reset_expires_at: null,
      })
      .eq("username", cleanUser);

    if (updateError) {
      return NextResponse.json(
        { error: "Could not update passcode." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Passcode updated. You can now sign in.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reset passcode." },
      { status: 500 }
    );
  }
}
