# CarTrade: Blockchain Vehicle Marketplace Frontend

[![Hyperledger Fabric](https://img.shields.io/badge/Hyperledger%20Fabric-v2.5.16-blue.svg)](https://www.hyperledger.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF.svg)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-v22-339933.svg)](https://nodejs.org/)

An enterprise-grade decentralized vehicle marketplace frontend engineered with React, Vite, and Hyperledger Fabric v2.5. Built as a high-fidelity student portfolio and technical placement demonstration.

---

## 1. Project Overview

The traditional pre-owned vehicle marketplace suffers from widespread information asymmetry, odometer fraud, counterfeit registration, and hidden ownership disputes. **CarTrade** introduces an immutable, decentralized title and provenance verification platform powered by permissioned enterprise blockchain technology.

### Real Ledger Asset Verification
- **Channel:** `mychannel`
- **Smart Contract (Chaincode):** `vehicle`
- **Genesis Test Asset:** `CAR001`
  - **Make:** Tata
  - **Model:** Nexon
  - **Owner:** DealerA
- **Strict Data Integrity:** Only genuine attributes returned by the Fabric chaincode (`vehicleId`, `make`, `model`, `owner`) are displayed. Zero simulated prices, fake mileage, or synthetic vehicle histories.

---

## 2. Core Features

- **Modern Classic Luxury Design:** Heritage automotive aesthetic featuring champagne gold (`#C9A961`), deep navy (`#0B1220`), and ivory backgrounds with Playfair Display and Inter typography.
- **Direct Primary Key Ledger Explorer:** Query any on-chain vehicle by ID (`GET /api/vehicles/:id`) with real-time feedback, debounce validation, and instant test shortcuts.
- **Cryptographic Provenance Deep Dive:** Dedicated `/vehicles/:id` route displaying transparent data provenance, smart contract details, and explicit verification scope explanations.
- **Architectural Flow Visualization:** Interactive visual breakdown of the end-to-end request lifecycle from React through the Express REST API and Fabric Gateway SDK to peer StateDB.
- **Private Data Collections (PDC) Showcase:** Technical breakdown of `DealerBuyerPrivateCollection` enforcing confidentiality between Org1 (Dealer) and Org2 (Buyer) while verifying that Org3 is strictly denied.
- **Fail-Safe Fallbacks:** Pure SVG car silhouette fallbacks prevent broken image layouts; graceful network error diagnostics assist with VirtualBox network configuration.
- **Accessibility & Performance:** WCAG-compliant color contrasts, visible focus rings, full keyboard navigability, and responsive support for reduced motion preferences (`prefers-reduced-motion`).

---

## 3. System Architecture

```
+-------------------------------------------------------------+
|                     REACT FRONTEND                          |
|             (Vite Dev Server - Port 5173)                   |
|   - Luxury Automotive Theme  - Direct Ledger Key Search     |
|   - Framer Motion Flow       - Pure SVG Vector Fallbacks    |
+------------------------------+------------------------------+
                               |
                               | HTTP REST Calls (fetch)
                               v
+-------------------------------------------------------------+
|                    NODE.js / EXPRESS SDK                    |
|                   (REST API - Port 3000)                    |
|   GET /api/health            GET /api/vehicles/:id          |
+------------------------------+------------------------------+
                               |
                               | gRPC / Fabric Gateway API
                               v
+-------------------------------------------------------------+
|             HYPERLEDGER FABRIC v2.5.16 NETWORK              |
|                     (Channel: mychannel)                    |
|   +-----------------------------------------------------+   |
|   | Smart Contract: "vehicle" (Go/Node)                 |   |
|   | Functions:                                          |   |
|   |   - ReadVehicle(id)   -> StateDB Query              |   |
|   |   - CreateVehicle(...)                              |   |
|   |   - CreatePrivateDeal (DealerBuyerPrivateCollection)|   |
|   |   - ReadPrivateDeal   (Org1 & Org2 only, Org3 denied|   |
|   +-----------------------------------------------------+   |
+-------------------------------------------------------------+
```

---

## 4. Technology Stack

- **Client:** React 18, Vite 6, React Router DOM v6, Lucide React icons, Framer Motion
- **Design Tokens:** Custom CSS System (No heavy CSS framework dependencies; clean 8px spacing scale, semantic CSS custom properties)
- **Backend Bridge:** Express.js, `@hyperledger/fabric-gateway`, Node.js v22
- **Distributed Ledger:** Hyperledger Fabric 2.5.16, Raft Consensus, LevelDB/CouchDB StateDB

---

## 5. Local Setup & Safe VM Transfer Guide

### A. Pre-packaged Transfer Archive
The archive `cartrade_frontend.zip` is generated one level above this folder:
```
C:\Users\Paras\Desktop\cartrade_frontend.zip
```
It contains only clean frontend source code, config files, and verification scripts (excluding `node_modules`, `dist`, `.env`, and screenshots).

---

### B. Step-by-Step Deployment inside Ubuntu VirtualBox

Run these commands inside your Ubuntu VM terminal:

#### 1. Unzip into Staging Directory
Transfer `cartrade_frontend.zip` to your VM and extract it into a staging folder:
```bash
mkdir -p ~/fabric-samples/cartrade/frontend_staging
unzip cartrade_frontend.zip -d ~/fabric-samples/cartrade/frontend_staging
```

#### 2. Back Up Existing Frontend
Protect your existing files before merging:
```bash
cd ~/fabric-samples/cartrade
if [ -d "frontend" ]; then
  cp -r frontend "frontend_backup_$(date +%Y%m%d_%H%M%S)"
  echo "Existing frontend safely backed up."
fi
```

#### 3. Merge Files Without Overwriting
Use `rsync` with `--backup` so any pre-existing files are preserved as `.bak`:
```bash
mkdir -p ~/fabric-samples/cartrade/frontend
rsync -av --backup --suffix=.bak --exclude="node_modules" ~/fabric-samples/cartrade/frontend_staging/ ~/fabric-samples/cartrade/frontend/
rm -rf ~/fabric-samples/cartrade/frontend_staging
```

#### 4. Verify Local Backend Connectivity
Run the included read-only verification script:
```bash
cd ~/fabric-samples/cartrade/frontend
bash scripts/verify.sh
```
This tests `GET /api/health`, `GET /api/vehicles/CAR001`, and `GET /api/vehicles/CAR999` against your local Node SDK server.

#### 5. Install Dependencies & Start Frontend
```bash
cd ~/fabric-samples/cartrade/frontend
npm install
npm run dev -- --host
```
Open `http://localhost:5173` in your browser.

---

### C. Direct Local Run (Windows Host Mode)

If running the dev server on Windows while backend runs in Ubuntu:
```bash
npm install
npm run dev -- --host
```

---

## 6. Real Backend API Documentation

The frontend interfaces exclusively with authentic endpoints provided by the Node.js SDK:

### 1. Health Check
- **Endpoint:** `GET /api/health`
- **Description:** Verifies service availability.
- **Response:**
  ```json
  {
    "status": "OK",
    "service": "CarTrade API"
  }
  ```

### 2. Query Vehicle by ID
- **Endpoint:** `GET /api/vehicles/:id`
- **Description:** Evaluates `ReadVehicle(id)` on channel `mychannel`.
- **Example:** `GET /api/vehicles/CAR001`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "vehicle": {
      "vehicleId": "CAR001",
      "make": "Tata",
      "model": "Nexon",
      "owner": "DealerA"
    }
  }
  ```
- **Response (404 Not Found):**
  ```json
  {
    "success": false,
    "message": "Vehicle CAR999 does not exist on the ledger"
  }
  ```

---

## 7. Connectivity & VirtualBox Troubleshooting

If your backend is running inside an **Ubuntu VirtualBox VM** and you open the frontend in a **Windows browser**:

1. **VirtualBox Port Forwarding (Recommended for NAT Mode):**
   - Open VirtualBox &rarr; Select your Ubuntu VM &rarr; **Settings** &rarr; **Network** &rarr; **Adapter 1** &rarr; **Advanced** &rarr; **Port Forwarding**.
   - Add a rule:
     - **Name:** `CarTrade-API`
     - **Protocol:** `TCP`
     - **Host IP:** `127.0.0.1` (or leave blank)
     - **Host Port:** `3000`
     - **Guest IP:** (leave blank or VM IP)
     - **Guest Port:** `3000`
   - Now `http://localhost:3000` from your Windows host connects directly to the VM's Node SDK!

2. **CORS Requirement:**
   If accessing from a Windows browser, your backend must permit cross-origin requests originating from the Vite dev server (`http://localhost:5173`). Check your existing `sdk/src/server.js` CORS setup to ensure requests from this origin are accepted.

---

## 8. Security & Best Practices

- **Zero Secret Leakage:** No private keys, admin certificates, TLS credentials, or wallet directories are packaged into the frontend bundle. All blockchain interactions are brokered exclusively through the server-side Node SDK.
- **Safe Route Encoding:** Vehicle keys in query parameters and URLs are passed through `encodeURIComponent`.
- **Defense in Depth `.gitignore`:** Strict ignore patterns safeguard against accidental commits of wallets, `.env` files, certificates, and build artifacts.

---

## 9. Known Limitations & Roadmap

- **No Bulk "List All Vehicles" API:** The current chaincode implements primary key lookups via `ReadVehicle`. A future enhancement can safely introduce a paginated range query (`GetStateByRange`) on the chaincode.
- **Private Deals REST Endpoints:** The chaincode has `CreatePrivateDeal` and `ReadPrivateDeal` deployed on `DealerBuyerPrivateCollection`. The implementation roadmap for these endpoints is documented in [PRIVATE_DEAL_BACKEND_PLAN.md](file:///C:/Users/Paras/Desktop/Hyperledger-fabric-%20project/PRIVATE_DEAL_BACKEND_PLAN.md).

