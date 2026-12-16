"use client";

import React, { useEffect, useMemo, useState } from "react";

type Currency = "USD" | "ZAR" | "MZN";
type Category =
  | "All"
  | "Bakkies"
  | "Light & Heavy Trucks"
  | "Excavators"
  | "Commodities";
type AuthView = "login" | "forgot" | "reset";
type ActiveTab = "catalog" | "track" | "fulfillment";
type Role = "client" | "desk_admin";

interface CatalogItem {
  id: string;
  category: Exclude<Category, "All">;
  leadTime: string;
  name: string;
  unitLabel: string;
  specs: string;
  terms: string;
  minDepositPct: number;
  priceUSD: number;
  supplierCostUSD: number;
}

interface OrderRecord {
  order_id: string;
  item_name: string;
  quantity: number;
  total_usd: number;
  deposit_usd: number;
  supplier_cost_usd?: number;
  hub: string;
  client_name: string;
  client_contact: string;
  status: string;
}

const FX_RATES: Record<Currency, number> = {
  USD: 1,
  ZAR: 18.2,
  MZN: 63.8,
};

const CATALOG: CatalogItem[] = [
  {
    id: "bakkie-gd6",
    category: "Bakkies",
    leadTime: "3-5 weeks",
    name: "2.8 GD-6 Double Cab 4x4 Bakkie",
    unitLabel: "per unit",
    specs: "2.8L Turbo Diesel, 4x4 Low Range, Heavy-Duty Suspension",
    terms: "DAP Johannesburg / Maputo · Min deposit: 35%",
    minDepositPct: 0.35,
    priceUSD: 34500,
    supplierCostUSD: 30200,
  },
  {
    id: "truck-4t",
    category: "Light & Heavy Trucks",
    leadTime: "4-6 weeks",
    name: "4-Ton Dropside / Box Truck",
    unitLabel: "per unit",
    specs: "Diesel chassis, reinforced cargo deck, fleet telematics ready",
    terms: "DAP SADC Corridor · Min deposit: 35%",
    minDepositPct: 0.35,
    priceUSD: 46000,
    supplierCostUSD: 40500,
  },
  {
    id: "excavator-20t",
    category: "Excavators",
    leadTime: "6-9 weeks",
    name: "20-Ton Hydraulic Crawler Excavator",
    unitLabel: "per machine",
    specs: "0.9-1.1 m3 bucket capacity, rock breaker hydraulic line, heavy undercarriage",
    terms: "CIF Maputo / Durban (SGS Inspected) · Min deposit: 40%",
    minDepositPct: 0.4,
    priceUSD: 98000,
    supplierCostUSD: 86000,
  },
  {
    id: "gold-kg",
    category: "Commodities",
    leadTime: "1-3 weeks",
    name: "Alluvial / Refinery Gold Lot (Per kg)",
    unitLabel: "per kg",
    specs: "Verified purity grade, assay documentation, armored logistics chain",
    terms: "Assay & Custody Verified · Min deposit: 50%",
    minDepositPct: 0.5,
    priceUSD: 78000,
    supplierCostUSD: 73500,
  },
  {
    id: "copper-mt",
    category: "Commodities",
    leadTime: "3-6 weeks",
    name: "Copper Cathodes / Concentrate Lot (Per MT)",
    unitLabel: "per MT",
    specs: "Grade A / contracted assay spec, weight bridge certificate, export/import docs",
    terms: "CIF Port / Border Weighbridge · Min deposit: 40%",
    minDepositPct: 0.4,
    priceUSD: 9100,
    supplierCostUSD: 7900,
  },
];

function formatMoney(amountUSD: number, currency: Currency) {
  const val = amountUSD * FX_RATES[currency];
  if (currency === "USD") {
    return `$${val.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  }
  if (currency === "ZAR") {
    return `R ${val.toLocaleString("en-ZA", { maximumFractionDigits: 0 })}`;
  }
  return `MT ${val.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export default function HomePage() {
  const [sessionUser, setSessionUser] = useState<{
    username: string;
    role: Role;
  } | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  const [authView, setAuthView] = useState<AuthView>("login");
  const [username, setUsername] = useState("");
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [resetCodeInput, setResetCodeInput] = useState("");
  const [newPasscode, setNewPasscode] = useState("");
  const [confirmPasscode, setConfirmPasscode] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");

  const [currency, setCurrency] = useState<Currency>("USD");
  const [tab, setTab] = useState<ActiveTab>("catalog");
  const [category, setCategory] = useState<Category>("All");
  const [search, setSearch] = useState("");
  const [selectedItemId, setSelectedItemId] = useState<string>(CATALOG[0].id);
  const [quantity, setQuantity] = useState<number>(1);
  const [paymentStructure, setPaymentStructure] = useState(
    "Deposit + Balance on Delivery"
  );
  const [deliveryHub, setDeliveryHub] = useState("Maputo Port / Corridor");
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  async function loadOrders() {
    const res = await fetch("/api/orders", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (active && data.user) {
            setSessionUser(data.user);
            await loadOrders();
          }
        }
      } finally {
        if (active) setLoadingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const selectedItem = useMemo(
    () => CATALOG.find((i) => i.id === selectedItemId) ?? CATALOG[0],
    [selectedItemId]
  );

  const filteredCatalog = useMemo(() => {
    return CATALOG.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [category, search]);

  const safeQty = Math.max(
    1,
    Number.isFinite(quantity) ? Math.floor(quantity) : 1
  );
  const estimatedTotalUSD = selectedItem.priceUSD * safeQty;
  const dueNowDepositUSD = estimatedTotalUSD * selectedItem.minDepositPct;
  const estSupplierCostUSD = selectedItem.supplierCostUSD * safeQty;
  const estGrossSpreadUSD = estimatedTotalUSD - estSupplierCostUSD;

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthMessage("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, passcode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Sign in failed.");
      return;
    }
    setSessionUser(data.user);
    setPasscode("");
    await loadOrders();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setSessionUser(null);
    setOrders([]);
  }

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthMessage("");
    const res = await fetch("/api/auth/forgot-passcode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Could not issue reset code.");
      return;
    }
    setResetCodeInput(data.resetCode || "");
    setAuthView("reset");
    setAuthMessage(`${data.message} Code: ${data.resetCode}`);
  }

  async function handleResetPasscode(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthMessage("");
    if (newPasscode !== confirmPasscode) {
      setAuthError("Passcodes do not match.");
      return;
    }
    const res = await fetch("/api/auth/reset-passcode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        resetCode: resetCodeInput,
        newPasscode,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Reset failed.");
      return;
    }
    setNewPasscode("");
    setConfirmPasscode("");
    setPasscode("");
    setAuthView("login");
    setAuthMessage(data.message || "Passcode updated.");
  }

  async function handleCreateReservation(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemName: selectedItem.name,
        quantity: safeQty,
        totalUSD: estimatedTotalUSD,
        depositUSD: dueNowDepositUSD,
        supplierCostUSD: estSupplierCostUSD,
        hub: `${deliveryHub} (${paymentStructure})`,
        clientName: clientName.trim() || "Corporate Buyer",
        clientContact: clientContact.trim() || "N/A",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) => [data.order, ...prev]);
      setTab("track");
    }
  }

  async function handlePayDepositYoco(order: OrderRecord) {
    try {
      setPayingOrderId(order.order_id);
      const amountZAR = Number((order.deposit_usd * FX_RATES.ZAR).toFixed(2));
      const origin = window.location.origin;

      const res = await fetch("/api/yoco/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.order_id,
          amountZAR,
          successUrl: `${origin}/?yoco=success&orderId=${encodeURIComponent(
            order.order_id
          )}`,
          cancelUrl: `${origin}/?yoco=cancelled&orderId=${encodeURIComponent(
            order.order_id
          )}`,
          failureUrl: `${origin}/?yoco=failed&orderId=${encodeURIComponent(
            order.order_id
          )}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.redirectUrl) {
        alert(data?.error || "Unable to initialize Yoco ZAR checkout.");
        return;
      }
      window.location.href = data.redirectUrl;
    } finally {
      setPayingOrderId(null);
    }
  }

  async function handleIssuePO(orderId: string) {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Supplier PO Issued" }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) =>
        prev.map((o) => (o.order_id === orderId ? data.order : o))
      );
    }
  }

  if (loadingSession) {
    return (
      <main className="auth-shell">
        <div className="auth-card text-center text-sm text-slate-400">
          Verifying session...
        </div>
      </main>
    );
  }

  if (!sessionUser) {
    return (
      <main className="auth-shell">
        <div className="auth-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Metallum · SADC Desk
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">
            {authView === "login" && "Portal Sign In"}
            {authView === "forgot" && "Forgot Passcode"}
            {authView === "reset" && "Reset Passcode"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Authorized access for pre-orders, deposits, and supplier fulfillment.
          </p>

          {authMessage && (
            <div className="mt-4 rounded-lg border border-emerald-700/60 bg-emerald-950/60 px-3 py-2 text-xs text-emerald-300">
              {authMessage}
            </div>
          )}
          {authError && (
            <div className="mt-4 rounded-lg border border-rose-700/60 bg-rose-950/60 px-3 py-2 text-xs text-rose-300">
              {authError}
            </div>
          )}

          {authView === "login" && (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="field-label">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="field-input"
                />
              </div>

              <div>
                <label className="field-label">Passcode</label>
                <div className="flex items-center gap-2 rounded-[10px] border border-slate-700 bg-slate-950 pr-2">
                  <input
                    type={showPasscode ? "text" : "password"}
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter passcode"
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    className="text-xs font-medium text-slate-400 hover:text-white"
                  >
                    {showPasscode ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError("");
                    setAuthMessage("");
                    setAuthView("forgot");
                  }}
                  className="text-amber-400 hover:underline"
                >
                  Forgot passcode?
                </button>
              </div>

              <button type="submit" className="btn-primary">
                Sign In
              </button>
            </form>
          )}

          {authView === "forgot" && (
            <form onSubmit={handleRequestReset} className="mt-5 space-y-4">
              <div>
                <label className="field-label">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="field-input"
                />
              </div>
              <button type="submit" className="btn-primary">
                Request Reset Code
              </button>
              <button
                type="button"
                onClick={() => setAuthView("login")}
                className="w-full text-xs text-slate-400 hover:text-white"
              >
                Back to Login
              </button>
            </form>
          )}

          {authView === "reset" && (
            <form onSubmit={handleResetPasscode} className="mt-5 space-y-4">
              <div>
                <label className="field-label">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="field-input"
                />
              </div>
              <div>
                <label className="field-label">Reset Code</label>
                <input
                  type="text"
                  required
                  value={resetCodeInput}
                  onChange={(e) => setResetCodeInput(e.target.value)}
                  className="field-input"
                />
              </div>
              <div>
                <label className="field-label">New Passcode</label>
                <input
                  type="password"
                  required
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  className="field-input"
                />
              </div>
              <div>
                <label className="field-label">Confirm New Passcode</label>
                <input
                  type="password"
                  required
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  className="field-input"
                />
              </div>
              <button type="submit" className="btn-primary">
                Update Passcode
              </button>
              <button
                type="button"
                onClick={() => setAuthView("login")}
                className="w-full text-xs text-slate-400 hover:text-white"
              >
                Back to Login
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 md:flex-row md:items-center">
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

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1">
            {(["USD", "ZAR", "MZN"] as Currency[]).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                className={`rounded-md px-3 py-1 text-xs font-semibold ${
                  currency === cur
                    ? "bg-amber-400 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {cur}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white"
          >
            Sign Out ({sessionUser.username})
          </button>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("catalog")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            tab === "catalog"
              ? "bg-amber-400 text-slate-950"
              : "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
          }`}
        >
          1. Pre-Order Catalog
        </button>
        <button
          type="button"
          onClick={() => setTab("track")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            tab === "track"
              ? "bg-amber-400 text-slate-950"
              : "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
          }`}
        >
          2. Track Client Order ({orders.length})
        </button>
        {sessionUser.role === "desk_admin" && (
          <button
            type="button"
            onClick={() => setTab("fulfillment")}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === "fulfillment"
                ? "bg-amber-400 text-slate-950"
                : "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
            }`}
          >
            3. Supplier Fulfillment Desk ({orders.length})
          </button>
        )}
      </div>

      {tab === "catalog" && (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "All",
                    "Bakkies",
                    "Light & Heavy Trucks",
                    "Excavators",
                    "Commodities",
                  ] as Category[]
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      category === cat
                        ? "bg-slate-100 text-slate-950"
                        : "border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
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
                placeholder="Search bakkie, truck, excav..."
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm text-white outline-none focus:border-amber-400 sm:w-60"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredCatalog.map((item) => {
                const isSelected = item.id === selectedItem.id;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-xl border p-5 ${
                      isSelected
                        ? "border-amber-400 bg-slate-900/90"
                        : "border-slate-800 bg-slate-900/50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-amber-400">
                          {item.category}
                        </span>
                        <span className="text-slate-400">
                          Lead: {item.leadTime}
                        </span>
                      </div>
                      <h2 className="mt-2 text-lg font-bold text-white">
                        {item.name}
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-300">
                        {item.specs}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">{item.terms}</p>
                    </div>

                    <div className="mt-4 flex items-end justify-between border-t border-slate-800 pt-4">
                      <div>
                        <div className="text-xl font-bold text-white">
                          {formatMoney(item.priceUSD, currency)}
                        </div>
                        <div className="text-xs text-slate-400">
                          {item.unitLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedItemId(item.id)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                          isSelected
                            ? "bg-amber-400 text-slate-950"
                            : "border border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
                        }`}
                      >
                        {isSelected ? "Selected" : "Select for Pre-Order"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-bold text-white">
              Create Client Pre-Order
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Generates an order ID so you can confirm client payment and order
              from your supplier.
            </p>

            <form onSubmit={handleCreateReservation} className="mt-4 space-y-3.5">
              <div>
                <label className="field-label">Selected Item / Commodity</label>
                <select
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="field-input"
                >
                  {CATALOG.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label">Quantity (unit)</label>
                <input
                  type="number"
                  min={1}
                  value={safeQty}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="field-input"
                />
              </div>

              <div>
                <label className="field-label">Payment Structure</label>
                <input
                  type="text"
                  value={paymentStructure}
                  onChange={(e) => setPaymentStructure(e.target.value)}
                  className="field-input"
                />
              </div>

              <div>
                <label className="field-label">Delivery / Handover Hub</label>
                <input
                  type="text"
                  value={deliveryHub}
                  onChange={(e) => setDeliveryHub(e.target.value)}
                  className="field-input"
                />
              </div>

              <div>
                <label className="field-label">Client / Company Name</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Company or buyer name"
                  className="field-input"
                />
              </div>

              <div>
                <label className="field-label">Client Phone or Email</label>
                <input
                  type="text"
                  value={clientContact}
                  onChange={(e) => setClientContact(e.target.value)}
                  placeholder="+27... or buyer@company.com"
                  className="field-input"
                />
              </div>

              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">
                    Estimated Total ({safeQty} unit)
                  </span>
                  <span className="font-semibold text-white">
                    {formatMoney(estimatedTotalUSD, currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Due Now (Deposit)</span>
                  <span className="font-bold text-amber-400">
                    {formatMoney(dueNowDepositUSD, currency)}
                  </span>
                </div>
                {sessionUser.role === "desk_admin" && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Est. Supplier Cost</span>
                      <span className="text-slate-200">
                        {formatMoney(estSupplierCostUSD, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Est. Gross Spread</span>
                      <span className="font-semibold text-emerald-400">
                        {formatMoney(estGrossSpreadUSD, currency)}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <button type="submit" className="btn-primary">
                Generate Pre-Order Reservation
              </button>
            </form>
          </aside>
        </div>
      )}

      {tab === "track" && (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <div
              key={order.order_id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="text-xs font-semibold text-amber-400">
                  {order.order_id} · {order.status}
                </div>
                <div className="mt-1 text-base font-bold text-white">
                  {order.item_name} × {order.quantity}
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  Hub: {order.hub} · Client: {order.client_name}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="text-right">
                  <div className="text-xs text-slate-400">Due Now (Deposit)</div>
                  <div className="text-base font-bold text-white">
                    {formatMoney(order.deposit_usd, currency)}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={payingOrderId === order.order_id}
                  onClick={() => handlePayDepositYoco(order)}
                  className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
                >
                  {payingOrderId === order.order_id
                    ? "Redirecting..."
                    : "Pay Deposit (Yoco ZAR)"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "fulfillment" && sessionUser.role === "desk_admin" && (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <div
              key={order.order_id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="text-xs font-semibold text-amber-400">
                  {order.order_id} · {order.status}
                </div>
                <div className="mt-1 text-base font-bold text-white">
                  {order.item_name} × {order.quantity}
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  Supplier Cost:{" "}
                  {formatMoney(order.supplier_cost_usd ?? 0, currency)} · Spread:{" "}
                  {formatMoney(
                    order.total_usd - (order.supplier_cost_usd ?? 0),
                    currency
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleIssuePO(order.order_id)}
                className="rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50"
              >
                Issue Supplier PO
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
