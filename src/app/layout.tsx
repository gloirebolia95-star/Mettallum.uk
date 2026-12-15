Build a Username + Passcode gated portal for `metallum.uk` (`metallum-uk-dusky.vercel.app`) — the Back-to-Back Pre-Order & Supplier Fulfillment portal ("Bakkies, Trucks, Excavators & Commodities Desk") — while keeping `src/app/layout.tsx` configured with:
- `metadata` title `"SADC Pre-Order & Supplier Fulfillment Portal"` and description `"Pre-order bakkies, trucks, excavators, and commodities with deposit tracking, supplier purchase orders, and live fulfillment status."`
- `./globals.css` imported at the top of `src/app/layout.tsx` and `<body className="min-h-screen bg-slate-950 text-slate-100 antialiased">{children}</body>`.

1. Username + Passcode Auth Views (`src/app/page.tsx` and `/api/auth/*` routes):
   - **Login View (Default when unauthenticated):** Username field + Passcode field (masked with show/hide toggle), "Forgot passcode?" link, and Sign In button.
   - **Forgot Passcode View:** Enter Username (and optional registered contact/email or recovery question/code) to request a passcode reset token/code, with clear feedback and a "Back to Login" link.
   - **Reset Passcode View:** Enter Username, reset token/code (or verified reset step), New Passcode, and Confirm New Passcode, validating passcode strength/length and updating the stored passcode hash so the user can sign in immediately with the new passcode.
   - **Session & Sign Out:** Store an HTTP-only signed session cookie (or verified session token) upon successful login, persist across reloads, block catalog/order/fulfillment data until signed in, and include a Sign Out button in the header.
   - **Role Support:** Support `client` and `desk_admin` (operator) roles so `3. Supplier Fulfillment Desk` and internal cost/spread details are restricted to authorized operators.

2. Styling & Layout Fix:
   - Ensure `./globals.css` is imported in `src/app/layout.tsx`, with `@import "tailwindcss";` in `src/app/globals.css` and `@tailwindcss/postcss` in `postcss.config.mjs`.
   - Style both the auth screens (Login, Forgot Passcode, Reset Passcode) and the authenticated desk cleanly with dark slate surfaces (`bg-slate-950`, `bg-slate-900`, `border-slate-800`, high-contrast text), spacing, borders, currency toggle (`USD` / `ZAR` / `MZN`), category filters (`All`, `Bakkies`, `Light & Heavy Trucks`, `Excavators`, `Commodities`), tabs (`1. Pre-Order Catalog`, `2. Track Client Order`, `3. Supplier Fulfillment Desk`), catalog items (`2.8 GD-6 Double Cab 4x4 Bakkie`, `4-Ton Dropside / Box Truck`, `20-Ton Hydraulic Crawler Excavator`, `Alluvial / Refinery Gold Lot (Per kg)`, `Copper Cathodes / Concentrate Lot (Per MT)`), and the `Create Client Pre-Order` summary (`Estimated Total`, `Due Now (Deposit)`, `Est. Supplier Cost`, `Est. Gross Spread`, `Generate Pre-Order Reservation`).

3. Yoco ZAR Checkout Integration:
   - Add `src/app/api/yoco/checkout/route.ts` using `process.env.YOCO_SECRET_KEY` to create a `ZAR` checkout session (`amountInCents = Math.round(Number(amountZAR) * 100)`) via `https://online.yoco.com/v1/checkouts` with `metadata: { orderId }`, returning `{ checkoutId, redirectUrl }`.
   - Convert `Due Now (Deposit)` into ZAR and redirect to `redirectUrl` with `successUrl`, `cancelUrl`, and `failureUrl` including `?orderId=...`.
