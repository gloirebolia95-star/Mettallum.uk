import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const secretKey = process.env.YOCO_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "YOCO_SECRET_KEY is not configured" },
        { status: 500 }
      );
    }

    const { orderId, amountZAR, successUrl, cancelUrl, failureUrl } =
      await req.json();
    const amountInCents = Math.round(Number(amountZAR) * 100);

    if (!orderId || !Number.isFinite(amountInCents) || amountInCents <= 0) {
      return NextResponse.json(
        { error: "Valid orderId and positive amountZAR are required." },
        { status: 400 }
      );
    }

    const yocoRes = await fetch("https://online.yoco.com/v1/checkouts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amountInCents,
        currency: "ZAR",
        successUrl,
        cancelUrl,
        failureUrl,
        metadata: { orderId },
      }),
    });

    const data = await yocoRes.json();
    if (!yocoRes.ok || !data?.redirectUrl) {
      return NextResponse.json(
        { error: "Failed to create Yoco checkout", details: data },
        { status: 502 }
      );
    }

    await supabaseAdmin
      .from("pre_orders")
      .update({ yoco_checkout_id: data.id })
      .eq("order_id", orderId);

    return NextResponse.json({
      checkoutId: data.id,
      redirectUrl: data.redirectUrl,
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error creating Yoco checkout" },
      { status: 500 }
    );
  }
}
