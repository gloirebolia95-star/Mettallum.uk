export type AssetCategory =
  | "All"
  | "Bakkies"
  | "Light & Heavy Trucks"
  | "Excavators"
  | "Commodities";

export type CurrencyCode = "ZAR" | "MZN" | "USD";

export type OrderStage =
  | "Pre-Order Reserved"
  | "Deposit Paid & Confirmed"
  | "Ordered from Supplier"
  | "Inspection / In Transit"
  | "Ready for Handover";

export interface CatalogItem {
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

export interface PreOrderRecord {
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

export const FX_RATES_FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  ZAR: 18.2,
  MZN: 63.85,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: "$",
  ZAR: "R ",
  MZN: "MT ",
};

export const ORDER_STAGES: OrderStage[] = [
  "Pre-Order Reserved",
  "Deposit Paid & Confirmed",
  "Ordered from Supplier",
  "Inspection / In Transit",
  "Ready for Handover",
];

export const INITIAL_CATALOG: CatalogItem[] = [
  {
    id: "bak-hilux-dc",
    name: "2.8 GD-6 Double Cab 4x4 Bakkie",
    category: "Bakkies",
    unitLabel: "unit",
    basePriceUSD: 34500,
    supplierCostUSD: 30200,
    minDepositPct: 35,
    leadTimeWeeks: "3–5 weeks",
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
    leadTimeWeeks: "4–6 weeks",
    incotermsOrHub: "DAP SADC Corridor",
    specs: " Euro-compliant diesel chassis, reinforced cargo deck, fleet telematics ready",
  },
  {
    id: "exc-20t-crawler",
    name: "20-Ton Hydraulic Crawler Excavator",
    category: "Excavators",
    unitLabel: "machine",
    basePriceUSD: 98000,
    supplierCostUSD: 86500,
    minDepositPct: 40,
    leadTimeWeeks: "6–9 weeks",
    incotermsOrHub: "CIF Maputo / Durban (SGS Inspected)",
    specs: "0.9–1.1 m3 bucket capacity, rock breaker hydraulic line, heavy undercarriage",
  },
  {
    id: "cmd-gold-dore",
    name: "Alluvial / Refinery Gold Lot (Per kg)",
    category: "Commodities",
    unitLabel: "kg",
    basePriceUSD: 78000,
    supplierCostUSD: 73200,
    minDepositPct: 50,
    leadTimeWeeks: "1–3 weeks",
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
    leadTimeWeeks: "3–6 weeks",
    incotermsOrHub: "CIF Port / Border Weighbridge",
    specs: "Grade A / contracted assay spec, weight bridge certificate, export/import docs",
  },
];

export const INITIAL_ORDERS: PreOrderRecord[] = [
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

export function convertFromUSD(amountUSD: number, currency: CurrencyCode): number {
  return Math.round(amountUSD * FX_RATES_FROM_USD[currency]);
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  return `${CURRENCY_SYMBOLS[currency]}${amount.toLocaleString("en-US")}`;
}
