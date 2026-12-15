"use client";

import React, { useMemo, useState } from "react";

type AssetCategory =
  | "All"
  | "Bakkies"
  | "Light & Heavy Trucks"
  | "Excavators"
  | "Commodities";

type CurrencyCode = "ZAR" | "MZN" | "USD";

type OrderStage =
  | "Pre-Order Reserved"
  | "Deposit Paid & Confirmed"
  | "Ordered from Supplier"
  | "Inspection / In Transit"
  | "Ready for Handover";

interface CatalogItem {
  id: string;
  name: string;
  category: Exclude<AssetCategory, "All">;
  unitLabel: string;
  basePriceUSD: number;
  supplierCostUSD: number;
  minDepositPct: number;
  leadTimeWeeks: string;
  incotermsOrHub: string;
  specs: string;
}

interface PreOrderRecord {
  orderId: string;
  createdAt: string;
  clientName: string;
  clientContact: string;
  deliveryHub: string;
  itemId: string;
  itemName: string;
  category: Exclude<AssetCategory, "All">;
  quantity: number;
  currency: CurrencyCode;
  totalAmount: number;
  depositAmount: number;
  supplierCostTotal: number;
  paymentMode: "Deposit" | "Full Upfront";
  paymentConfirmed: boolean;
  supplierPO: string;
  stage: OrderStage;
}

const FX_RATES_FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  ZAR: 18.2,
  MZN: 63.85,
};

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: "$",
  ZAR: "R ",
  MZN: "MT ",
};

const ORDER_STAGES: OrderStage[] = [
  "Pre-Order Reserved",
  "Deposit Paid & Confirmed",
  "Ordered from Supplier",
  "Inspection / In Transit",
  "Ready for Handover",
];

const INITIAL_CATALOG: CatalogItem[] = [
  {
    id: "bak-hilux-dc",
    name: "2.8 GD-6 Double Cab 4x4 Bakkie",
    category: "Bakkies",
    unitLabel: "unit",
    basePriceUSD: 34500,
    supplierCostUSD: 30200,
    minDepositPct: 35,
    leadTimeWeeks: "3-5 weeks",
    incotermsOrHub: "DAP Johannesburg / Maputo",
    specs: "2.8L Turbo Diesel, 4x4 Low Range, Heavy-Duty Suspension",
  },
  {
    id: "trk-4t-box",
    name: "4-Ton Dropside / Box Truck",
    category: "Light & Heavy Trucks",
    unitLabel: "unit",
    basePriceUSD: 46000,
    supplierCostUSD: 40500,
    minDepositPct: 35,
    leadTimeWeeks: "4-6 weeks",
    incotermsOrHub: "DAP SADC Corridor",
    specs: "Diesel chassis, reinforced cargo deck, fleet telematics ready",
  },
  {
    id: "exc-20t-crawler",
    name: "20-Ton Hydraulic Crawler Excavator",
    category: "Excavators",
    unitLabel: "machine",
    basePriceUSD: 98000,
    supplierCostUSD: 86500,
    minDepositPct: 40,
    leadTimeWeeks: "6-9 weeks",
    incotermsOrHub: "CIF Maputo / Durban (SGS Inspected)",
    specs: "0.9-1.1 m3 bucket capacity, rock breaker hydraulic line, heavy undercarriage",
  },
  {
    id: "cmd-gold-dore",
    name: "Alluvial / Refinery Gold Lot (Per kg)",
    category: "Commodities",
    unitLabel: "kg",
    basePriceUSD: 78000,
    supplierCostUSD: 73200,
    minDepositPct: 50,
    leadTimeWeeks: "1-3 weeks",
    incotermsOrHub: "Assay & Custody Verified",
    specs: "Verified purity grade, assay documentation, armored logistics chain",
  },
  {
    id: "cmd-copper-cath",
    name: "Copper Cathodes / Concentrate Lot (Per MT)",
    category: "Commodities",
    unitLabel: "MT",
    basePriceUSD: 9100,
    supplierCostUSD: 8400,
    minDepositPct: 40,
    leadTimeWeeks: "3-6 weeks",
    incotermsOrHub: "CIF Port / Border Weighbridge",
    specs: "Grade A / contracted assay spec, weight bridge certificate, export/import docs",
  },
];

const INITIAL_ORDERS: PreOrderRecord[] = [
  {
    orderId: "PO-2026-1041",
    createdAt: "2026-12-10",
    clientName: "Maputo Corridor Logistics Lda",
    clientContact: "ops@maputocorridor.example",
    deliveryHub: "Maputo, Mozambique",
    itemId: "bak-hilux-dc",
    itemName: "2.8 GD-6 Double Cab 4x4 Bakkie",
    category: "Bakkies",
    quantity: 2,
    currency: "USD",
    totalAmount: 69000,
    depositAmount: 24150,
    supplierCostTotal: 60400,
    paymentMode: "Deposit",
    paymentConfirmed: true,
    supplierPO: "SUP-2026-882",
    stage: "Ordered from Supplier",
  },
];

function convertFromUSD(amountUSD: number, currency: CurrencyCode): number {
  return Math.round(amountUSD * FX_RATES_FROM_USD[currency]);
}

function formatMoney(amount: number, currency: CurrencyCode): string {
  return `${CURRENCY_SYMBOLS[currency]}${amount.toLocaleString("en-US")}`;
}

const CATEGORIES: AssetCategory[] = [
  "All",
  "Bakkies",
  "Light & Heavy Trucks",
  "Excavators",
  "Commodities",
];

const HUBS = [
  "Maputo, Mozambique",
  "Johannesburg, South Africa",
  "Beira / Tete Corridor, Mozambique",
  "Durban, South Africa",
  "Gaborone, Botswana",
  "Lusaka, Zambia",
];

export default function PreOrderPortalPage() {
  const [activeTab, setActiveTab] = useState<"catalog" | "tracker" | "admin">(
    "catalog"
  );
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [category, setCategory] = useState<AssetCategory>("All");
  const [search, setSearch] = useState("");

  const [catalog, setCatalog] = useState<CatalogItem[]>(INITIAL_CATALOG);
  const [orders, setOrders] = useState<PreOrderRecord[]>(INITIAL_ORDERS);

  const [selectedItemId, setSelectedItemId] = useState<string>(
    INITIAL_CATALOG[0].id
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [clientName, setClientName] = useState<string>("");
  const [clientContact, setClientContact] = useState<string>("");
  const [deliveryHub, setDeliveryHub] = useState<string>(HUBS[0]);
  const [paymentMode, setPaymentMode] = useState<"Deposit" | "Full Upfront">(
    "Deposit"
  );
  const [lookupId, setLookupId] = useState<string>(INITIAL_ORDERS[0].orderId);
  const [lastCreatedOrder, setLastCreatedOrder] =
    useState<PreOrderRecord | null>(null);

  const [poDrafts, setPoDrafts] = useState<Record<string, string>>({});

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] =
    useState<Exclude<AssetCategory, "All">>("Excavators");
  const [newUnitLabel, setNewUnitLabel] = useState("unit");
  const [newPriceUSD, setNewPriceUSD] = useState("50000");
  const [newCostUSD, setNewCostUSD] = useState("44000");
  const [newDepositPct, setNewDepositPct] = useState("40");
  const [newLeadTime, setNewLeadTime] = useState("4-6 weeks");
  const [newSpecs, setNewSpecs] = useState(
    "Standard export & inspection specification"
  );

  const filteredCatalog = useMemo(() => {
    return catalog.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [catalog, category, search]);

  const activeItem =
    catalog.find((c) => c.id === selectedItemId) || catalog[0];

  const quotePreview = useMemo(() => {
    const safeQty = Math.max(1, Number.isFinite(quantity) ? quantity : 1);
    const unitClientPrice = convertFromUSD(activeItem.basePriceUSD, currency);
    const unitSupplierCost = convertFromUSD(
      activeItem.supplierCostUSD,
      currency
    );
    const totalAmount = unitClientPrice * safeQty;
    const supplierCostTotal = unitSupplierCost * safeQty;
    const depositAmount =
      paymentMode === "Full Upfront"
        ? totalAmount
        : Math.round((totalAmount * activeItem.minDepositPct) / 100);
    const grossMargin = totalAmount - supplierCostTotal;

    return {
      safeQty,
      totalAmount,
      supplierCostTotal,
      depositAmount,
      grossMargin,
    };
  }, [activeItem, currency, quantity, paymentMode]);

  function handleCreatePreOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim() || !clientContact.trim()) return;

    const newOrder: PreOrderRecord = {
      orderId: `PO-2026-${Math.floor(1100 + Math.random() * 8800)}`,
      createdAt: new Date().toISOString().slice(0, 10),
      clientName: clientName.trim(),
      clientContact: clientContact.trim(),
      deliveryHub,
      itemId: activeItem.id,
      itemName: activeItem.name,
      category: activeItem.category,
      quantity: quotePreview.safeQty,
      currency,
      totalAmount: quotePreview.totalAmount,
      depositAmount: quotePreview.depositAmount,
      supplierCostTotal: quotePreview.supplierCostTotal,
      paymentMode,
      paymentConfirmed: false,
      supplierPO: "",
      stage: "Pre-Order Reserved",
    };

    setOrders((prev) => [newOrder, ...prev]);
    setLastCreatedOrder(newOrder);
    setLookupId(newOrder.orderId);
    setClientName("");
    setClientContact("");
    setQuantity(1);
  }

  function handleConfirmPayment(orderId: string) {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.orderId === orderId
          ? {
              ...ord,
              paymentConfirmed: true,
              stage:
                ord.stage === "Pre-Order Reserved"
                  ? "Deposit Paid & Confirmed"
                  : ord.stage,
            }
          : ord
      )
    );
  }

  function handlePlaceSupplierOrder(orderId: string) {
    const poValue = (poDrafts[orderId] || "").trim();
    if (!poValue) return;
    setOrders((prev) =>
      prev.map((ord) =>
        ord.orderId === orderId
          ? {
              ...ord,
              paymentConfirmed: true,
              supplierPO: poValue,
              stage: "Ordered from Supplier",
            }
          : ord
      )
    );
  }

  function handleStageChange(orderId: string, stage: OrderStage) {
    setOrders((prev) =>
      prev.map((ord) => (ord.orderId === orderId ? { ...ord, stage } : ord))
    );
  }

  function handleAddCatalogItem(e: React.FormEvent) {
    e.preventDefault();
    const priceNum = Number(newPriceUSD);
    const costNum = Number(newCostUSD);
    const depNum = Math.min(100, Math.max(10, Number(newDepositPct) || 35));
    if (!newName.trim() || !Number.isFinite(priceNum) || priceNum <= 0) return;

    const item: CatalogItem = {
      id: `${newCategory.toLowerCase().slice(0, 3)}-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      unitLabel: newUnitLabel.trim() || "unit",
      basePriceUSD: priceNum,
      supplierCostUSD:
        Number.isFinite(costNum) && costNum > 0
          ? costNum
          : Math.round(priceNum * 0.88),
      minDepositPct: depNum,
      leadTimeWeeks: newLeadTime.trim() || "4-6 weeks",
      incotermsOrHub: "DAP / CIF Regional Hub",
      specs: newSpecs.trim() || "Pre-order specification",
    };

    setCatalog((prev) => [item, ...prev]);
    setSelectedItemId(item.id);
    setNewName("");
  }

  const trackedOrder = useMemo(() => {
    const q = lookupId.trim().toLowerCase();
    return (
      orders.find(
        (o) =>
          o.orderId.toLowerCase() === q ||
          o.clientName.toLowerCase().includes(q)
      ) || null
    );
  }, [orders, lookupId]);

  const adminSummary = useMemo(() => {
    const confirmedOrders = orders.filter((o) => o.paymentConfirmed);
    const readyToSupplierOrder = orders.filter(
      (o) => o.paymentConfirmed && !o.supplierPO
    );
    const estGrossProfitUSD = orders.reduce((acc, o) => {
      const factor = FX_RATES_FROM_USD[o.currency];
      return acc + (o.totalAmount - o.supplierCostTotal) / factor;
    }, 0);
    const estSupplierCommitUSD = orders
      .filter((o) => Boolean(o.supplierPO))
      .reduce((acc, o) => {
        const factor = FX_RATES_FROM_USD[o.currency];
        return acc + o.supplierCostTotal / factor;
      }, 0);

    return {
      totalCount: orders.length,
      confirmedCount: confirmedOrders.length,
      readyToSupplierCount: readyToSupplierOrder.length,
      estGrossProfitUSD: Math.round(estGrossProfitUSD),
      estSupplierCommitUSD: Math.round(estSupplierCommitUSD),
    };
  }, [orders]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-4 border-b border-slate-800 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Back-to-Back Pre-Order &amp; Supplier Fulfillment
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Bakkies, Trucks, Excavators &amp; Commodities Desk
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Client reserves &amp; pays deposit/settlement first then you issue the
            supplier purchase order and track delivery to handover.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(["USD", "ZAR", "MZN"] as CurrencyCode[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setCurrency(code)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                currency === code
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-900 text-slate-300 ring-1 ring-slate-800 hover:ring-slate-700"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </header>

      <nav className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("catalog")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            activeTab === "catalog"
              ? "bg-white text-slate-950"
              : "bg-slate-900 text-slate-300 hover:bg-slate-800"
          }`}
        >
          1. Pre-Order Catalog
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("tracker")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            activeTab === "tracker"
              ? "bg-white text-slate-950"
              : "bg-slate-900 text-slate-300 hover:bg-slate-800"
          }`}
        >
          2. Track Client Order
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("admin")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            activeTab === "admin"
              ? "bg-white text-slate-950"
              : "bg-slate-900 text-slate-300 hover:bg-slate-800"
          }`}
        >
          3. Supplier Fulfillment Desk ({orders.length})
        </button>
      </nav>

      {activeTab === "catalog" && (
        <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      category === cat
                        ? "bg-amber-400 text-slate-950"
                        : "bg-slate-900 text-slate-300 ring-1 ring-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bakkie, truck, excavator, gold..."
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm text-white placeholder-slate-500 sm:w-60"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredCatalog.map((item) => {
                const displayPrice = convertFromUSD(item.basePriceUSD, currency);
                const isSelected = item.id === activeItem.id;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                      isSelected
                        ? "border-amber-400 bg-slate-900/90"
                        : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-medium text-amber-300">
                          {item.category}
                        </span>
                        <span className="text-xs text-slate-400">
                          Lead: {item.leadTimeWeeks}
                        </span>
                      </div>
                      <h2 className="mt-2 text-base font-semibold text-white">
                        {item.name}
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">{item.specs}</p>
                      <p className="mt-2 text-xs text-slate-500">
                        Terms: {item.incotermsOrHub} · Min deposit:{" "}
                        {item.minDepositPct}%
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                      <div>
                        <div className="text-base font-bold text-white">
                          {formatMoney(displayPrice, currency)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          per {item.unitLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedItemId(item.id)}
                        className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-300"
                      >
                        Select for Pre-Order
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-lg font-semibold text-white">
              Create Client Pre-Order
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Generates an order ID so you can confirm client payment and order
              from your supplier.
            </p>

            <form onSubmit={handleCreatePreOrder} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Selected Item / Commodity
                </label>
                <select
                  value={activeItem.id}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  {catalog.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Quantity ({activeItem.unitLabel})
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Payment Structure
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) =>
                      setPaymentMode(
                        e.target.value as "Deposit" | "Full Upfront"
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    <option value="Deposit">
                      Deposit ({activeItem.minDepositPct}%)
                    </option>
                    <option value="Full Upfront">Full Upfront (100%)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Delivery / Handover Hub
                </label>
                <select
                  value={deliveryHub}
                  onChange={(e) => setDeliveryHub(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  {HUBS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Client / Company Name
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g., Zambezi Mining & Haulage"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Client Phone or Email
                </label>
                <input
                  type="text"
                  required
                  value={clientContact}
                  onChange={(e) => setClientContact(e.target.value)}
                  placeholder="client@company.com or +258..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>
                    Estimated Total ({quotePreview.safeQty}{" "}
                    {activeItem.unitLabel})
                  </span>
                  <span className="font-semibold text-white">
                    {formatMoney(quotePreview.totalAmount, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-amber-300">
                  <span>Due Now ({paymentMode})</span>
                  <span className="font-semibold">
                    {formatMoney(quotePreview.depositAmount, currency)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-1.5 text-slate-400">
                  <span>Est. Supplier Cost</span>
                  <span>
                    {formatMoney(quotePreview.supplierCostTotal, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Est. Gross Spread</span>
                  <span>{formatMoney(quotePreview.grossMargin, currency)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-amber-400 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300"
              >
                Generate Pre-Order Reservation
              </button>
            </form>

            {lastCreatedOrder && (
              <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-200">
                <div className="font-semibold">
                  Order Created: {lastCreatedOrder.orderId}
                </div>
                <p className="mt-1 text-emerald-300/90">
                  Collect{" "}
                  <strong>
                    {formatMoney(
                      lastCreatedOrder.depositAmount,
                      lastCreatedOrder.currency
                    )}
                  </strong>{" "}
                  from {lastCreatedOrder.clientName}, then confirm payment in
                  the Fulfillment Desk before ordering from your supplier.
                </p>
              </div>
            )}
          </aside>
        </section>
      )}

      {activeTab === "tracker" && (
        <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">
            Track Client Order &amp; Fulfillment Stage
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Enter an Order ID (such as{" "}
            <code className="text-amber-300">PO-2026-1041</code>) or client name.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Order ID or client name"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:w-80"
            />
          </div>

          {!trackedOrder ? (
            <p className="mt-6 text-sm text-slate-400">
              No matching order found. Check the ID or switch to the Fulfillment
              Desk tab to view all orders.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-950 p-4">
                <div>
                  <div className="text-xs text-slate-400">
                    {trackedOrder.orderId} · Created {trackedOrder.createdAt}
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    {trackedOrder.itemName} × {trackedOrder.quantity}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Client: {trackedOrder.clientName} (
                    {trackedOrder.clientContact}) · Hub:{" "}
                    {trackedOrder.deliveryHub}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Current Stage</div>
                  <div className="text-sm font-semibold text-amber-300">
                    {trackedOrder.stage}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Supplier PO:{" "}
                    {trackedOrder.supplierPO
                      ? trackedOrder.supplierPO
                      : "Pending client payment & supplier order"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                {ORDER_STAGES.map((st, idx) => {
                  const currentIdx = ORDER_STAGES.indexOf(trackedOrder.stage);
                  const reached = idx <= currentIdx;
                  return (
                    <div
                      key={st}
                      className={`rounded-lg border p-3 text-xs ${
                        reached
                          ? "border-amber-400/60 bg-amber-400/10 text-amber-200"
                          : "border-slate-800 bg-slate-950 text-slate-500"
                      }`}
                    >
                      <div className="font-semibold">Step {idx + 1}</div>
                      <div className="mt-1">{st}</div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                  <div className="text-xs text-slate-400">Contract Total</div>
                  <div className="mt-1 text-lg font-bold text-white">
                    {formatMoney(
                      trackedOrder.totalAmount,
                      trackedOrder.currency
                    )}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                  <div className="text-xs text-slate-400">
                    Initial {trackedOrder.paymentMode}
                  </div>
                  <div className="mt-1 text-lg font-bold text-amber-300">
                    {formatMoney(
                      trackedOrder.depositAmount,
                      trackedOrder.currency
                    )}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                  <div className="text-xs text-slate-400">
                    Client Payment Status
                  </div>
                  <div className="mt-1 text-lg font-bold text-white">
                    {trackedOrder.paymentConfirmed
                      ? "Confirmed"
                      : "Awaiting Settlement"}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === "admin" && (
        <section className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-xs text-slate-400">Total Pre-Orders</div>
              <div className="mt-1 text-2xl font-bold text-white">
                {adminSummary.totalCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-xs text-slate-400">
                Ready to Order from Supplier
              </div>
              <div className="mt-1 text-2xl font-bold text-amber-400">
                {adminSummary.readyToSupplierCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-xs text-slate-400">
                Supplier POs Issued (Est. USD)
              </div>
              <div className="mt-1 text-2xl font-bold text-white">
                ${adminSummary.estSupplierCommitUSD.toLocaleString("en-US")}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-xs text-slate-400">
                Est. Gross Spread (USD)
              </div>
              <div className="mt-1 text-2xl font-bold text-emerald-400">
                ${adminSummary.estGrossProfitUSD.toLocaleString("en-US")}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.orderId}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-amber-300">
                        {ord.orderId}
                      </span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                        {ord.category}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium ${
                          ord.paymentConfirmed
                            ? "bg-emerald-950 text-emerald-300"
                            : "bg-amber-950 text-amber-300"
                        }`}
                      >
                        {ord.paymentConfirmed
                          ? "Client Paid"
                          : "Unpaid / Pending"}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-white">
                      {ord.itemName} × {ord.quantity} — {ord.clientName}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Total: {formatMoney(ord.totalAmount, ord.currency)} · Due
                      Now: {formatMoney(ord.depositAmount, ord.currency)} ·
                      Supplier Cost:{" "}
                      {formatMoney(ord.supplierCostTotal, ord.currency)} · Hub:{" "}
                      {ord.deliveryHub}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!ord.paymentConfirmed && (
                      <button
                        type="button"
                        onClick={() => handleConfirmPayment(ord.orderId)}
                        className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                      >
                        1. Confirm Client Payment
                      </button>
                    )}

                    <select
                      value={ord.stage}
                      onChange={(e) =>
                        handleStageChange(
                          ord.orderId,
                          e.target.value as OrderStage
                        )
                      }
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    >
                      {ORDER_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2 border-t border-slate-800 pt-3 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={poDrafts[ord.orderId] ?? ord.supplierPO}
                    onChange={(e) =>
                      setPoDrafts((prev) => ({
                        ...prev,
                        [ord.orderId]: e.target.value,
                      }))
                    }
                    placeholder="Enter Supplier PO / Reference (e.g., SUP-2026-905)"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white sm:w-72"
                  />
                  <button
                    type="button"
                    onClick={() => handlePlaceSupplierOrder(ord.orderId)}
                    className="rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-300"
                  >
                    2. Record Supplier Order &amp; Dispatch
                  </button>
                  {ord.supplierPO && (
                    <span className="text-xs text-emerald-300">
                      Active Supplier PO: <strong>{ord.supplierPO}</strong>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddCatalogItem}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <h3 className="text-base font-semibold text-white">
              Add New Bakkie, Truck, Excavator or Commodity Listing
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Listing title"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(
                    e.target.value as Exclude<AssetCategory, "All">
                  )
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="Bakkies">Bakkies</option>
                <option value="Light & Heavy Trucks">
                  Light &amp; Heavy Trucks
                </option>
                <option value="Excavators">Excavators</option>
                <option value="Commodities">Commodities</option>
              </select>
              <input
                type="number"
                required
                value={newPriceUSD}
                onChange={(e) => setNewPriceUSD(e.target.value)}
                placeholder="Client Price (USD)"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                required
                value={newCostUSD}
                onChange={(e) => setNewCostUSD(e.target.value)}
                placeholder="Supplier Cost (USD)"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={newUnitLabel}
                onChange={(e) => setNewUnitLabel(e.target.value)}
                placeholder="Unit (unit, machine, kg, MT)"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                value={newDepositPct}
                onChange={(e) => setNewDepositPct(e.target.value)}
                placeholder="Min Deposit %"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={newLeadTime}
                onChange={(e) => setNewLeadTime(e.target.value)}
                placeholder="Lead time (e.g., 4-6 weeks)"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={newSpecs}
                onChange={(e) => setNewSpecs(e.target.value)}
                placeholder="Key specs / grade"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="mt-4 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-slate-200"
            >
              Add Listing to Catalog
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
