import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("pre_orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to fetch pre-orders." },
      { status: 500 }
    );
  }

  const orders = (data || []).map((row) => {
    if (session.role === "desk_admin") return row;
    const { supplier_cost_usd: _omitted, ...clientSafe } = row;
    return clientSafe;
  });

  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const orderId = `MTL-${Math.floor(1000 + Math.random() * 9000)}`;

    const record = {
      order_id: orderId,
      item_name: String(body.itemName || ""),
      quantity: Math.max(1, Number(body.quantity || 1)),
      total_usd: Number(body.totalUSD || 0),
      deposit_usd: Number(body.depositUSD || 0),
      supplier_cost_usd: Number(body.supplierCostUSD || 0),
      hub: String(body.hub || "Maputo Port / Corridor"),
      client_name: String(body.clientName || "Corporate Buyer"),
      client_contact: String(body.clientContact || "N/A"),
      status: "Awaiting Deposit",
      created_by: session.username,
    };

    const { data, error } = await supabaseAdmin
      .from("pre_orders")
      .insert(record)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Could not save pre-order." },
        { status: 500 }
      );
    }

    if (session.role !== "desk_admin") {
      const { supplier_cost_usd: _omitted, ...clientSafe } = data;
      return NextResponse.json({ order: clientSafe }, { status: 201 });
    }

    return NextResponse.json({ order: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid order request." },
      { status: 400 }
    );
  }
}
