# RC Detailing — Mobile Van & 403 Willapa Ln Diamond Bar Bay

Full-stack booking, mobile dispatch radius engine, and clearcoat inspection web app for **RC Detailing** (`403 Willapa Ln, Diamond Bar, CA 91765`).

## Features
- **Dual-Mode Fulfillment**:
  - **Mobile Rig Comes To You**: Self-contained `0 PPM` deionized water & quiet power dispatched across Diamond Bar, Walnut, Chino Hills, Rowland Heights, Brea, Yorba Linda, Fullerton, Pomona, and surrounding corridors (`$0` travel within 12 miles of `403 Willapa Ln`).
  - **Drive-In Home Bay (`403 Willapa Ln, Diamond Bar, CA 91765`)**: Direct drop-off at our shaded Diamond Bar home detail bay (`$0` travel fee always, dust-shielded ceramic/polishing cure environment, instant Google/Apple Maps routing).
- **Interactive Clearcoat Before / After Split-Wiper** & cabin/bay technical inspection stage.
- **Coachbuilder Specification Ledger** dynamically priced by vehicle footprint (`Coupe / Sedan`, `Mid-Size SUV / Pickup`, `3-Row SUV / Full-Size Truck`).
- **Live Slot Reservation + RFC 5545 `.ics` Calendar Invite** generation.
- **Owner Dispatch & Rate Desk** (`Dispatch` button in navbar) to manage incoming appointments and update shop rates/contact details live.

## Deploy on Render

### Option A — Standard Render Web Service
1. In Render, click **New +** -> **Web Service** and connect this GitHub repository.
2. Render auto-detects Node:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
3. Deploy — Express serves both the compiled Vite frontend (`dist/`) and `/api/*` endpoints on Render's assigned `PORT` (`0.0.0.0`).

### Option B — Render Blueprint (`render.yaml`)
1. In Render, click **New +** -> **Blueprint** and select this repository (`render.yaml` is preconfigured with `/api/health`).

## Local Development

```bash
pnpm install
pnpm test
pnpm build
pnpm start
```
