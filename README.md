# ♻️ EcoSort AI

**AI-powered waste sorting, recycling guidance, DIY upcycle coach, and CO₂ savings tracker** built for **Arbiter Hacks V1**.

[![GitHub Repo](https://img.shields.io/badge/GitHub-EcoSort--AI-181717?style=for-the-badge&logo=github)](https://github.com/nidaashraf476/EcoSort-AI)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20App-059669?style=for-the-badge&logo=googlechrome)](https://YOUR-DEPLOYED-LINK-HERE)
[![Demo Video](https://img.shields.io/badge/Watch-Demo%20Video-FF0000?style=for-the-badge&logo=youtube)](https://YOUR-DEMO-VIDEO-LINK-HERE)

---

## ✨ What EcoSort AI Does

Everyday recycling rules are confusing, so recyclable glass, cardboard, and plastic often end up in general waste. **EcoSort AI** lets users snap or upload a photo of any waste item and instantly get:

- **Clear Classification:** Item name, category, and recyclability status.
- **Bin Recommendation:** Color-coded bin guide (Blue, Green, Yellow, or Black).
- **Actionable Disposal Steps:** Step-by-step instructions to prepare the item properly.
- **DIY Upcycle Ideas:** Practical ways to reuse items before throwing them away.
- **CO₂ Impact Tracking:** Estimated CO₂ saved per scan, persisted locally in SQLite.
- **Installable PWA:** Responsive UI with `manifest.json` and icon support for desktop and mobile home screens.

---

## 🧠 Resilient AI Architecture

Free vision endpoints can frequently return `404 Not Found` (slug changes) or `503 Unavailable` (traffic spikes). EcoSort AI handles this cleanly with a two-layer pipeline:

1. **Dynamic Free Vision Lookup:** Queries OpenRouter's live `/api/v1/models` endpoint to pick currently active free multimodal models automatically.
2. **Smart Image Fallback:** If live APIs are rate-limited or unavailable, a lightweight Pillow-based fallback analyzes image color/brightness and filename hints so the app stays responsive during demos.

---

## 🛠️ Tech Stack

- **Backend:** Python, FastAPI, Uvicorn, Pydantic, Pillow
- **Database:** SQLite (`ecosort.db`)
- **Frontend:** HTML, Tailwind CSS, Vanilla JavaScript
- **PWA:** Web App Manifest (`static/manifest.json`), SVG Icon (`static/icon.svg`)
- **AI Integration:** OpenRouter API (with live free-model discovery + fallback)

---

## 🚀 Quick Start (Run Locally)

1. **Clone the repository**
   ```bash
   git clone [https://github.com/nidaashraf476/EcoSort-AI.git](https://github.com/nidaashraf476/EcoSort-AI.git)
   cd EcoSort-AI
