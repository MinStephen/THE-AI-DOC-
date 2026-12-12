---
title: "Document Upload & Payments App — Build Plan"
subtitle: "Upload PDF/JPEG documents · Pay in Naira, USD, BTC and WKC"
date: "December 2026"
---

# 1. Summary

A web app where people **create an account, upload a PDF or JPEG document, and pay a fee** in **Naira (₦), US Dollars ($), Bitcoin (BTC) or WKC**. An admin dashboard lets you see every upload and payment, act on them, and issue refunds.

- **Build method:** Claude writes the code; you open the business and payment accounts, make decisions, and test.
- **Time to launch:** about 8–10 weeks.
- **One-time cost:** about $1,750 – $9,300 (mostly legal and security testing).
- **Running cost:** about $20 – $110 per month to start, plus a small fee on each payment.

# 2. The one decision you need to make: what is the fee for?

The app collects money, so it needs a reason someone pays. Pick the one that matches your idea:

| Option | Example | Effect on the build |
|---|---|---|
| **A. Pay to submit** | Someone uploads a certificate, ID or form and pays you to verify, review, stamp, translate or process it. | Simplest. Covered by this plan. |
| **B. Pay a service fee** | A school, agency or company collects application forms plus an application fee. | Same as A. Covered by this plan. |
| **C. Pay to download** | People sell documents (notes, e-books, templates) and buyers pay to download them. | A marketplace. Adds seller payouts, commissions and disputes: about 3–4 extra weeks and more legal work. |

**How this plan handles it:** the app is built around **"services"** that you create in the admin dashboard. Each service has a name, a description and a price (for example, *"Certificate Verification — ₦5,000 / $5"*). That works for A and B straight away, and it's a starting point for C later.

# 3. Features

## 3.1 First version (launch)

**For users**

- Sign up / log in with email + password or Google; password reset
- Choose a service and see its price in ₦ or $
- Upload one or more PDF or JPEG files (up to 10 MB each, adjustable)
- Pay by: Naira card / bank transfer / USSD, USD card, BTC, or WKC
- See their order history, payment status and receipts
- Get an email when payment is confirmed and when the order status changes

**For you (admin)**

- Dashboard: today's orders, payments and revenue by currency
- Create, edit and switch off services and prices
- View and download uploaded documents securely
- Change an order's status (Received → In review → Completed / Rejected) and add a note
- Refund card payments; record manual crypto refunds
- Export orders and payments to Excel/CSV
- Activity log of who did what

## 3.2 Later (after launch)

- Mobile apps (Android / iPhone)
- Extra coins (USDT, ETH, SOL, $AIDOC)
- Marketplace / download sales (option C)
- AI document checks (detect blurry images, read text, flag missing pages)
- Multiple admin staff with different permissions
- WhatsApp notifications

# 4. Technology

| Part | Choice | Why |
|---|---|---|
| Website + server | **Next.js** (React) | One codebase for pages and server logic; works well on phones |
| Hosting | **Vercel** | Free to start, scales automatically |
| Database + logins | **Supabase** (PostgreSQL) | Accounts, data and access rules in one place; free tier to start |
| File storage | **Supabase Storage** or **Cloudflare R2** | Private, encrypted, cheap (about $0.015 per GB per month) |
| Virus scanning | **ClamAV** (or a scanning API) | Every upload scanned before anyone opens it |
| Naira + USD payments | **Paystack** (Flutterwave as backup) | Cards, bank transfer and USSD; Nigerian business account |
| BTC payments | **NOWPayments** (or CoinPayments) | Handles BTC addresses and confirmations; can auto-convert |
| WKC payments | **Custom code on BNB Smart Chain** | Gateways rarely support WKC (see section 6) |
| Exchange rates | **CoinGecko** API (crypto), Paystack / CBN rate (₦/$) | Live prices for quotes |
| Emails | **Resend** or Postmark | Receipts and status emails |
| Error tracking | **Sentry** | Alerts when something breaks |

# 5. How a payment works

1. **User picks a service** and uploads files. An order is created with status *Awaiting payment*.
2. **User picks a currency.** The price is shown in that currency.
   - ₦ and $: fixed price you set.
   - BTC and WKC: converted from the $ price at the live rate, then **locked for 15 minutes**.
3. **User pays.**
   - Card / transfer / USSD: Paystack checkout.
   - BTC: a payment address and QR code from NOWPayments.
   - WKC: a payment address and QR code from our own system.
4. **Payment is confirmed by the provider's server, never by the user's browser.** Paystack and NOWPayments send a signed message (a webhook) to our server; our WKC watcher reads the blockchain. Our server double-checks the amount before marking the order *Paid*.
5. **Order moves to *Received*.** The user gets a receipt email, and you see it in the dashboard.

**Problem cases the app handles:**

- **Quote expired** (crypto sent after 15 minutes): re-price at the current rate; if short, ask for the difference.
- **Underpaid:** order stays unpaid and the user is shown how much is missing.
- **Overpaid:** order is marked paid and the extra is flagged for refund.
- **Duplicate webhook:** each payment can only be counted once.
- **Wrong coin / wrong network:** clear warnings on the payment screen ("Send WKC on BNB Smart Chain only").

# 6. WKC: the custom part

WKC needs its own code because most payment gateways don't list it.

- **Confirm first:** the exact WKC token contract address and network (believed to be **BNB Smart Chain, BEP-20**). Everything depends on this.
- **Payment addresses:** each order gets its own deposit address, generated from your master wallet, so payments can't be confused.
- **Watcher:** a background job reads the BNB Chain every few seconds, spots WKC sent to an order's address, and confirms it after about 15 blocks (under a minute).
- **Sweeping:** received WKC is moved to your main wallet. That needs a little BNB for network fees, so you keep a small BNB balance.
- **Price:** taken from CoinGecko or the main exchange pool.
  - **Risk:** small coins can move 10–30% in a day and can be hard to sell in large amounts.
  - **Recommendation:** convert WKC regularly, or cap how much WKC you accept per day.
- **Wallet keys:** **you** hold the master wallet's recovery phrase. The server only holds what it needs to create addresses. This is the most sensitive part of the system and gets extra testing.

The same method can later add $AIDOC on Solana or other tokens.

# 7. Data stored

| Table | Holds |
|---|---|
| Users | Name, email, phone, login details |
| Services | Name, description, price in ₦ and $, on/off |
| Orders | Who, which service, status, notes, dates |
| Documents | File name, type, size, storage location, virus-scan result |
| Payments | Currency, amount, provider, reference, status |
| Crypto invoices | Coin, address, quoted amount, rate, expiry, transaction hash |
| Activity log | Every admin action and status change |

# 8. Security

- Only PDF and JPEG accepted, checked by the file's **real content**, not just its name
- Size limits; virus scan on every file
- Files stored **private and encrypted**; viewed only through short-lived secure links
- Users can only ever see their own files and orders (database-level rules)
- Payment confirmations verified by signature, never by the user's browser
- Admin accounts require two-step login (2FA)
- Rate limiting on login, upload and payment endpoints to stop abuse
- Daily database backups
- Independent security test before launch

# 9. Legal and business checklist (you)

- [ ] Register the business with **CAC** (needed for Paystack and a business bank account)
- [ ] Open a **business bank account**, plus a dollar (domiciliary) account if you want USD to settle in dollars
- [ ] Apply for **Paystack** (and optionally Flutterwave) business accounts; ask Paystack to enable USD
- [ ] Open a **NOWPayments** (or CoinPayments) merchant account
- [ ] Create the **WKC / BNB Chain wallet** and store its recovery phrase offline, safely
- [ ] Lawyer review:
  - Terms of Service and Privacy Policy
  - **Nigeria Data Protection Act 2023** duties (uploaded documents contain personal data)
  - Whether accepting crypto needs **SEC Nigeria** registration under the Investments and Securities Act 2025
- [ ] Ask an accountant about **VAT (7.5%)** and income tax on fees, including crypto income
- [ ] Decide your **refund policy**
- [ ] Buy the **domain name**

# 10. Build phases

| Week | Phase | Claude builds | You do |
|---|---|---|---|
| 1 | **Setup** | Project, hosting, database, design | Start CAC registration; decide the fee type (section 2); buy domain |
| 1–2 | **Accounts + uploads** | Sign-up/login, services, upload with virus scan, order history | Test on your phone; give service names and prices |
| 2–3 | **Naira + USD** | Paystack checkout, webhooks, receipts | Apply for Paystack; share test keys |
| 3–4 | **BTC** | NOWPayments integration, live quotes, expiry handling | Open NOWPayments account; share test keys |
| 4–6 | **WKC** | BNB Chain address generation, watcher, sweeping, price feed | Confirm WKC contract; create wallet; test with small amounts |
| 5–6 | **Admin dashboard** | Orders, documents, refunds, exports, activity log | Try running a day of fake orders |
| 6–8 | **Testing + hardening** | Automated tests, fixes, backups, monitoring | Security test (hire tester); lawyer reviews terms |
| 8–10 | **Launch** | Switch to live keys, final checks | Small soft launch with friends; then go public |

Payment provider approvals can take days to weeks, so **start CAC and Paystack applications in week 1**.

# 11. Costs

## One-time

| Item | Cost (USD) |
|---|---|
| Claude subscription during the build (2–3 months) | $200 – $600 |
| Domain name (per year) | $10 – $20 |
| CAC registration (with agent) | ~$40 – $100 |
| Lawyer: terms, privacy, crypto/SEC advice | $500 – $3,000 |
| Security test | $1,000 – $5,000 |
| Design / logo touch-ups | $0 – $500 |
| Mobile apps, only if wanted later (Apple $99/yr, Google $25) | $0 – $125 |
| **Total** | **≈ $1,750 – $9,300** (≈ ₦2.6M – ₦14M at ₦1,500/$) |

## Monthly (early stage)

| Item | Cost |
|---|---|
| Hosting | $0 – $25 |
| Database | $0 – $25 |
| File storage | $1 – $10 |
| Email | $0 – $20 |
| Monitoring | $0 – $30 |
| Small BNB balance for WKC sweeping | ~$5 – $20 |
| **Total** | **≈ $20 – $130** |

## Per payment (taken from each payment)

| Method | Typical fee |
|---|---|
| Paystack — local Naira | 1.5% + ₦100, capped at ₦2,000 |
| Paystack — international card | about 3.9% + ₦100 |
| NOWPayments — BTC | about 0.5–1% + network fee |
| WKC (our own code) | no gateway fee; BNB network fee is cents |

*Check each provider's current price list before setting your prices. Exchange rates change; ₦1,500/$ is an estimate.*

# 12. Main risks

| Risk | How we reduce it |
|---|---|
| Payment account approval is slow | Apply in week 1; build and test with test keys meanwhile |
| Crypto rules in Nigeria change or need registration | Lawyer review; use a licensed gateway; keep crypto optional |
| WKC price drops or is hard to sell | 15-minute quotes; convert often; daily WKC limit |
| Lost wallet recovery phrase | You keep it offline in two safe places; never stored on the server |
| Someone uploads malware or illegal material | File checks, virus scanning, admin review, report/delete tools |
| Data breach of personal documents | Encryption, private storage, 2FA, security test, data protection policy |
| Fake "payment confirmed" attempts | Server-side webhook signature checks only |

# 13. What I need from you to start

1. **Which fee type: A, B or C** (section 2), and your first services with prices.
2. **App name** (or keep it under THE AIDOC brand).
3. **WKC contract address** (confirm it's the BNB Chain token).
4. **Web only for now, or mobile apps too?**
5. Go-ahead to start **Phase 1** in this repository.
