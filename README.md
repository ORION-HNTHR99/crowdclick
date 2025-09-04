# 🗳️ CrowdClick – Polling App

A full-stack polling application built with **Next.js (App Router)**, **Supabase**, and **Shadcn UI**, deployed on **Vercel**. Users can create polls, vote in real time, and share polls via QR codes.

--_

## ✨ Key Features

* 🔐 **Authentication** – Email/password login with Supabase Auth
* 🗳️ **Poll Management** – Create, view, and manage polls
* ✋ **Voting System** – One vote per user, secured with Supabase Row-Level Security
* ⚡ **Real-time Updates** – Live poll results powered by Supabase Realtime
* 📱 **QR Code Sharing** – Generate scannable codes for easy poll access
* 📊 **Dashboard** – View your polls and voting history
* 🎨 **Modern UI** – Styled with Tailwind + Shadcn components

---

## 🏗️ Tech Stack

* **Frontend:** Next.js 14 (App Router), React, Shadcn UI, Tailwind CSS
* **Backend:** Supabase (Postgres, Auth, Realtime, Row-Level Security)
* **Deployment:** Vercel
* **Other Tools:** TypeScript, ESLint, Prettier

---

## 📂 Project Structure

```
/app
  /auth        → login & register pages
  /dashboard   → user’s polls & history
  /polls       → poll creation & voting
/components   → UI & reusable components
/lib          → utilities (Supabase client, helpers)
```

---

## 🚀 Getting Started

1. Clone repo & install dependencies:

   ```bash
   npm install
   ```
2. Configure Supabase project & update `.env` with keys.
3. Run development server:

   ```bash
   npm run dev
   ```

---

## 🔮 Roadmap

* ✅ Authentication (email/password)
* ✅ Poll creation & voting
* ✅ Real-time results
* 🚧 Analytics dashboard
* 🚧 Mobile-first optimizations
* 🚧 Advanced auth (OAuth, anonymous voting)