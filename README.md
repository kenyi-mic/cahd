<div align="center">

<img src="./public/images/logo.webp" alt="CAHD" width="120" />

# CAHD Website

**Community Action for Health & Development**

*Healthy Communities, Sustainable Futures*

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-Proprietary-2E7D32)](./LICENSE)

**A bilingual, accessible, and modern website for a South Sudanese non-profit.**

[Overview](#-overview) · [Features](#-features) · [Getting Started](#-getting-started) · [Project Structure](#-project-structure) · [Content Management](#-content-management) · [Deployment](#-deployment)

</div>

---

## 🌍 Overview

The **CAHD Website** is the official digital presence for **Community Action for Health & Development (CAHD)** — a South Sudanese national non-profit committed to improving the health, wellbeing, resilience and socio-economic conditions of vulnerable and underserved communities.

Built with **Next.js 16 (App Router)**, **React 19**, and **TypeScript**, the site delivers:

- A **bilingual** experience (English & Arabic) with full RTL support
- **Light and dark themes** with user preference persistence
- **Accessible, mobile-first** design following WCAG 2.2 AA guidelines
- A **catch-all routing architecture** for a lightweight, single-component page system
- **Secure action forms** for donations, contact, feedback, and newsletters with honeypot protection and rate limiting
- **Leaflet-powered maps** with pinpoint accuracy for office location
- **Consent-based analytics** with a user-controlled opt-in/opt-out toggle

> **Slogan:** *Healthy Communities, Sustainable Futures*
> **Country of Operation:** Republic of South Sudan
> **Head Office:** Nyakuron West Extension Block 3, Juba
> **Established:** 2021 · **Registration No.:** 3928

---

## ✨ Features

### 🎨 Design & Branding
- Modern, clean, internationally-recognized NGO aesthetic
- **Primary brand colors:** Blue and Green on a white canvas
- Consistent typography, spacing, and visual identity
- High-quality, community-centered imagery
- Responsive layouts from 320 px mobile to ultra-wide desktop
- Smooth micro-interactions with reduced-motion respect

### 🌐 Multilingual Support
- **English** (default) and **Arabic** with full RTL mirroring
- Language preference persisted in `localStorage`
- `<html lang>` and `dir` updated dynamically
- All UI strings, forms, and content translated

### ♿ Accessibility
- WCAG 2.2 AA compliant
- Semantic HTML with landmark regions
- **Focus management** for dialogs (trap + restore)
- `aria-current`, `aria-live`, `aria-busy` on interactive elements
- **Skip-to-content** link
- Keyboard-navigable menus, carousel, and modal dialogs
- `prefers-reduced-motion` respected across animations
- High-contrast dark theme

### 🧩 Architecture
- **Catch-all routing** (`app/[[...path]]`) — one component, many pages
- **Content-driven** pages from `data/content.ts` — no per-page files
- **Server API routes** for content and form submissions
- **Client-side state** for language, theme, and carousel without remounts
- **Abort-safe** async fetches — no unhandled `AbortError` under React 19 Strict Mode
- **Isolated page components** ready for incremental refactor (see `components/pages/`)

### 📝 Forms
- **Donate** — Stripe Checkout with amount presets and custom entry
- **Contact** — name, email, and message with validation
- **Safeguarding / Feedback** — optional anonymity for sensitive reports
- **Newsletter** — double opt-in with confirmation email
- **Honeypot fields** — invisible to users, trap bots
- **Rate limiting** — server-side throttle on repeated attempts
- **Consent** — explicit checkbox for newsletter subscriptions
- **Accessible error states** — `aria-invalid`, `aria-describedby`, live regions

### 🗺️ Interactive Map
- **Leaflet + OpenStreetMap** (no API key required)
- Pinpoint-accuracy pin with custom SVG icon
- Accuracy circle to visually communicate location confidence
- "Get directions" and "Open in OpenStreetMap" links
- Dark theme tile filter
- Fully responsive 50/50 split on contact page (form left, map right)
- Graceful stacking below 900 px

### 📊 Analytics (Opt-in)
- **Google Analytics 4** integration
- **Consent-first** — no tracking until user explicitly allows
- **Revocable** via footer "Analytics settings" link
- Anonymized IP addresses
- SPA route-change tracking

### 🔒 Security
- **No inline scripts** in production
- **Content Security Policy** ready
- **CSRF protection** on form endpoints (via origin checks)
- **Rate limiting** with per-IP tracking
- **Input validation** on both client and server
- **Safeguarding-first** design for sensitive complaint forms

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 20.0.0 |
| npm | ≥ 10.0.0 |
| Git | ≥ 2.40 |

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/cahd/cahd-website.git
cd cahd-website

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local and fill in the required values (see below)

# 4. Start the development server
npm run dev