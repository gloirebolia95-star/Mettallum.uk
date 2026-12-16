import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "desk_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const { status } = await req.json();

  if (!status || typeof status !== "string") {
    return NextResponse.json({ error: "Status required" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("pre_orders")
    .update({ status })
    .eq("order_id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }

  return NextResponse.json({ order: data });
}
