<div align="center">

# 🍵 Get Me A Chai

**A full-stack creator crowdfunding & tipping platform built with Next.js 16, MongoDB, NextAuth.js, and Razorpay.**

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Razorpay](https://img.shields.io/badge/Payments-Razorpay-02042B?style=for-the-badge&logo=razorpay&logoColor=3395FF)](https://razorpay.com/)

🌐 **[Live Demo](https://get-me-a-chai.hemantpandey.in/)** · 📂 **[Repository](https://github.com/TheHemantPandey/Get-Me-A-Chai)**

</div>

---

## 📌 Overview

**Get Me A Chai** is a full-stack "Buy Me a Coffee" style crowdfunding web application where creators can authenticate with GitHub, customize a public tipping page (`/<username>`), configure their own Razorpay credentials, and receive direct support with custom messages from fans.

Built with the **Next.js App Router**, it combines Server Components, Server Actions, and API Route Handlers to deliver a secure, end-to-end payment and creator-management workflow.

---

## ✨ Key Features & Engineering Highlights

* **GitHub OAuth & Session Management:** Implemented with **NextAuth.js** (`lib/auth.js`), automatically provisioning MongoDB user records on first sign-in with unique username collision handling.
* **End-to-End Razorpay Payment Pipeline:**
  * Server-side order creation (`initiate` Server Action) in INR subunits (paise) with pending payment persistence (`done: false`).
  * Cryptographic HMAC signature verification (`validatePaymentVerification`) in `/api/razorpay` before marking transactions complete (`done: true`).
* **Security-First Profile Management:**
  * `updateProfile` Server Action authenticates requests via `getServerSession(authOptions)` instead of trusting client-supplied email fields.
  * Write-only `razorpaysecret` handling—secrets are never returned to client components (`fetchUser` exposes only boolean configuration flags).
* **Data Consistency:** Updating a creator's username in the dashboard atomically cascades the change across all historical `Payment` records (`to_user`).
* **Dynamic Creator Pages & Leaderboard:** Server-rendered `/[username]` routes with `notFound()` handling, dynamic SEO metadata (`generateMetadata`), total funds raised, and a **Top 10 Supporters** leaderboard sorted by contribution amount.

---

## 🔄 Payment & Auth Architecture

```mermaid
sequenceDiagram
    actor Supporter
    participant UI as Creator Page (/[username])
    participant SA as Server Action (initiate)
    participant DB as MongoDB
    participant RZP as Razorpay Checkout & API
    participant CB as POST /api/razorpay

    Supporter->>UI: Enter name, message & amount
    UI->>SA: initiate(amount, username, form)
    SA->>DB: Fetch creator's Razorpay Key & Secret
    SA->>RZP: Create Razorpay Order (INR)
    SA->>DB: Save pending Payment (done: false)
    SA-->>UI: Return order_id
    UI->>RZP: Open Razorpay Checkout Modal
    Supporter->>RZP: Complete payment
    RZP->>CB: POST payment_id, order_id, signature
    CB->>CB: validatePaymentVerification()
    CB->>DB: Update Payment (done: true)
    CB-->>UI: Redirect to /[username]?paymentdone=true
```

---

## 📸 Screenshots

| Creator Dashboard (Setup Profile) | Creator Page & Supporters (Test Donations) |
| :---: | :---: |
| <img width="600" alt="Setup Profile" src="https://github.com/user-attachments/assets/bfa4249c-3c45-4e76-b2b0-c0993fae2cf9" /> | <img width="600" alt="Test Donations" src="https://github.com/user-attachments/assets/d4f4f730-6a2c-4bb6-b42d-4b938640ff63" /> |

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.1.1` (App Router, Server Actions, React Compiler) |
| **Frontend** | React `19.2.3`, Tailwind CSS `v4`, React Toastify |
| **Authentication** | NextAuth.js `4.24.13` (GitHub OAuth Provider) |
| **Database & ODM** | MongoDB Atlas, Mongoose `9.0.2` |
| **Payment Gateway** | Razorpay Node SDK `2.9.6` & Checkout.js |

---

## 📁 Project Structure

```text
Get-Me-A-Chai/
├── actions/
│   └── useractions.js             # Server Actions: initiate, fetchUser, fetchPayments, updateProfile
├── app/
│   ├── [username]/page.js         # Dynamic creator profile & tipping page (SSR + metadata)
│   ├── about/page.js              # Platform overview page
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth route handler (GET, POST)
│   │   └── razorpay/route.js      # Razorpay callback & signature verification
│   ├── dashboard/page.js          # Protected creator dashboard route
│   ├── login/page.js              # OAuth login page
│   ├── globals.css                # Tailwind CSS v4 styles
│   ├── layout.js                  # Root layout with SessionWrapper, Navbar & Footer
│   └── page.js                    # Landing page
├── components/
│   ├── Dashboard.js               # Profile & Razorpay configuration form
│   ├── Footer.js
│   ├── Navbar.js                  # Session-aware navigation & account dropdown
│   ├── PaymentPage.js             # Razorpay checkout trigger & Top 10 Supporters list
│   └── SessionWrapper.js          # Client NextAuth SessionProvider
├── db/
│   └── connectDb.js               # Cached Mongoose connection helper
├── lib/
│   └── auth.js                    # Shared NextAuth options & callbacks
└── models/
    ├── Payment.js                 # Payment schema (oid, to_user, amount, done)
    └── User.js                    # User schema (unique email & username)
```

---

## 🚀 Getting Started

### Prerequisites

* Node.js `18.x` or later
* MongoDB Atlas cluster (or local MongoDB instance)
* GitHub OAuth App credentials
* Razorpay Test Mode API Keys (configured per creator in the Dashboard)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/TheHemantPandey/Get-Me-A-Chai.git
   cd Get-Me-A-Chai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env.local` file in the project root:
   ```env
   NEXT_PUBLIC_URL=http://localhost:3000
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_nextauth_secret

   # Database (supports MONGO_URI or MONGODB_URI)
   MONGO_URI=your_mongodb_connection_string

   # GitHub OAuth
   GITHUB_ID=your_github_oauth_client_id
   GITHUB_SECRET=your_github_oauth_client_secret
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗺 Roadmap

* [ ] Enable additional OAuth providers (Google, LinkedIn) on the login page
* [ ] Add Razorpay webhook support for asynchronous payment reconciliation
* [ ] Creator analytics dashboard (monthly earnings chart & supporter export)

---

<div align="center">
Built by <strong>Hemant Pandey</strong>
</div>
