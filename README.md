# CARBONCHAIN: Blockchain-Powered Carbon Credit Trading, Tracking & Retirement Registry

[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue.svg)](https://soliditylang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18.x-cyan.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.x-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38B2AC.svg)](https://tailwindcss.com/)
[![EVM Compatibility](https://img.shields.io/badge/EVM-Cancun%20Compatible-green.svg)](https://ethereum.org/)

---

## 1. Overview

**CARBONCHAIN** is a full-stack, enterprise-grade, decentralized environmental asset registry and secondary marketplace built on Ethereum Virtual Machine (EVM) architecture. The platform digitizes, tracks, trades, and permanently retires voluntary carbon credits ($1 \text{ credit} = 1 \text{ metric tonne of } \text{CO}_2\text{e}$ sequestered or avoided).

By combining immutable smart contracts (`CarbonCreditTrading.sol`), cryptographic SHA-256 IPFS metadata anchoring, role-based access control (RBAC), and atomic peer-to-peer settlement, CARBONCHAIN provides radical transparency and mathematically eliminates the single greatest flaw in traditional voluntary carbon markets: **double-counting and unverified re-selling**.

---

## 2. Problem Statement

Traditional Voluntary Carbon Markets (VCM) suffer from systemic structural failures:

1. **Double-Counting & Double-Selling**: Credits issued in one registry are frequently sold across multiple opaque OTC brokers or retired simultaneously by multiple entities to claim corporate ESG offsets.
2. **Opaque Intermediaries & High Broker Fees**: Brokerage intermediaries consume up to 30–40% of capital intended for verified ecological projects.
3. **Traceability Deficits**: Lack of immutable lifecycle history makes verifying the exact origin, vintage year, registry standard (e.g., Verra, Gold Standard, ISO 14064-2), and additionality coordinates difficult for downstream corporate buyers.
4. **Counterparty & Settlement Risk**: Trade settlement and ownership transfer are disconnected, resulting in counterparty defaults and delayed clearing.

---

## 3. Objectives

- **Tokenize Verified Carbon Credits**: Digitize physical carbon audit records into unique, verifiable on-chain assets anchored by cryptographic IPFS metadata CIDs.
- **Enforce State-Machine Lifecycle**: Implement strict contract invariants ensuring transitions follow: `ACTIVE → LISTED → RETIRED` (with terminal irreversibility upon retirement).
- **Atomic Marketplace Settlement**: Enable trustless, non-custodial secondary trading where funds (ETH) and asset ownership exchange simultaneously in a single atomic transaction.
- **Permanent, Public Proof-of-Retirement**: Create a publicly verifiable registry where burned credits generate cryptographic retirement certificates with zero risk of re-circulation.
- **Role-Based Governance**: Protect registry integrity through explicit permissions (`Admin`, `Authorized Issuer`, `Buyer/Seller`, and `Public Verifier`).

---

## 4. Industry Relevance

As global Net-Zero targets approach under Article 6 of the Paris Climate Agreement, international carbon accounting requires decentralized infrastructure that bridges local forestry/renewable projects with multinational corporate buyers.

- **Voluntary Carbon Market Projection**: Expected to surpass $50B+ globally by 2030.
- **Corporate Scope 1, 2 & 3 Compliance**: Enterprises require tamper-evident digital records for ESG disclosure and auditor verification.
- **Digital MRV (Measurement, Reporting & Verification)**: Integrating smart contracts with remote IoT/satellite sensor metadata establishes verifiable additionality.

---

## 5. Carbon Credit Concept

A **Carbon Credit** is a certified tradable instrument representing the reduction, avoidance, or sequestration of **1 metric tonne of carbon dioxide equivalent ($\text{tCO}_2\text{e}$)** from the atmosphere.

$$\text{1 Carbon Credit} \equiv 1\text{ Metric Tonne }\text{CO}_2\text{e}$$

- **Vintage Year**: The specific calendar year in which the emission reduction or sequestration occurred.
- **Additionality**: The guarantee that the greenhouse gas reduction would not have occurred without the revenue generated from the carbon credit sale.
- **Permanence**: Assurance that sequestered carbon (e.g., afforestation or soil capture) will remain out of the atmosphere for decades.
- **Retirement**: The irreversible "burning" or consumption of a credit on behalf of a beneficiary entity to claim climate neutrality, removing it permanently from circulation.

---

## 6. Blockchain Concepts Utilized

- **State-Machine Invariants**: Explicit terminal states preventing state regression or double-spending.
- **Checks-Effects-Interactions (CEI)**: Reentrancy prevention during atomic ETH transfer and ownership migration.
- **Cryptographic Hashing (Keccak-256 & SHA-256)**: Secure generation of unique Certificate IDs and IPFS content identifiers.
- **Indexed Event Emission**: Real-time logging of `CreditIssued`, `CreditListed`, `CreditPurchased`, `CreditTransferred`, and `CreditRetired` for sub-millisecond querying and off-chain indexing.
- **Role-Based Access Control (RBAC)**: Modifiers `onlyOwner` and `onlyAuthorizedIssuer` regulating privileged administrative workflows.

---

## 7. Actors & User Personas

| Actor | Persona / Wallet | Permissions & Responsibilities |
|---|---|---|
| **Platform Admin** | `0x5B38...ddC4` | Deploys contract, authorizes accredited verifiers/issuers, revokes fraudulent issuers, audits system parameters. |
| **Authorized Issuer** | `0xAb84...35cb` | Accredited carbon registry/auditor. Validates MRV audit reports, mints serialized carbon credits with IPFS CID anchoring. |
| **Project Owner / Seller** | `0x4B20...02db` | Project developers holding active credits. Lists assets on the secondary marketplace, sets ETH prices, executes P2P transfers. |
| **Corporate Buyer** | `0x7873...abaB` | ESG-driven corporate entity. Purchases listed credits with simulated ETH, manages digital inventory, executes offset retirements. |
| **Public Auditor / Viewer** | `0x90F7...b906` | External stakeholders, ESG rating agencies, and regulatory auditors. Inspects blockchain explorer, verifies hashes, validates certificates. |

---

## 8. Technology Stack

### Smart Contract & Blockchain Layer
- **Language**: Solidity `^0.8.20`
- **Compiler**: EVM Cancun / London compatible
- **Testing Framework**: Hardhat, Mocha & Chai
- **Security Primitives**: Custom Errors, Checks-Effects-Interactions, OpenZeppelin Access Control patterns

### Frontend Architecture
- **Framework**: React 18 with TypeScript 5
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4 (Carbon Dark High-Contrast Aesthetic)
- **Icons**: Lucide React
- **Data Visualization**: Recharts & D3.js
- **Animation & Effects**: Motion & Canvas Confetti

---

## 9. System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           REACT 18 WEB APPLICATION                      │
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │
│  │  Marketplace │  │ Issuer Portal│  │  Portfolio   │  │ Verification│ │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬──────┘ │
│         │                 │                 │                 │        │
│  ┌──────┴─────────────────┴─────────────────┴─────────────────┴──────┐ │
│  │                    EVM Web3 Context Provider                      │ │
│  │    (Account Management, Atomic State Machine, Receipt Dispatch)   │ │
│  └──────────────────────────────────┬────────────────────────────────┘ │
└─────────────────────────────────────┼───────────────────────────────────┘
                                      │ Simulated Web3 Provider / JSON-RPC
┌─────────────────────────────────────▼───────────────────────────────────┐
│                    SOLIDITY SMART CONTRACT LAYER                        │
│                     (CarbonCreditTrading.sol)                           │
│                                                                         │
│  ┌─────────────────────────┐           ┌─────────────────────────────┐  │
│  │     Access Control      │           │     Registry State Core     │  │
│  │ (onlyOwner, onlyIssuer) │           │ (Credits, Issuers, Balances)│  │
│  └────────────┬────────────┘           └──────────────┬──────────────┘  │
│               │                                       │                 │
│  ┌────────────┴────────────┐           ┌──────────────┴──────────────┐  │
│  │   Marketplace Engine    │           │    Retirement & Certificate │  │
│  │ (Escrow & Settlement)   │           │      (Permanent Burning)    │  │
│  └─────────────────────────┘           └─────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Carbon Credit Data Model

```solidity
enum CreditStatus { ACTIVE, LISTED, RETIRED }

struct CarbonCredit {
    uint256 id;                   // Canonical integer identifier (1, 2, 3...)
    string tokenId;               // Human-readable serialized ID (e.g. CC-2026-001)
    string projectTitle;          // Project Name (e.g. Rajasthan Solar Farm)
    string projectType;           // Sector (Renewable Energy, Forestry, Blue Carbon)
    string country;               // Geographical location (e.g. India, Brazil)
    string location;              // Regional sub-district or province
    uint256 vintageYear;          // Year of verified sequestration (e.g. 2026)
    uint256 tonnesCO2e;           // Quantity in metric tonnes
    address issuer;               // Accredited issuing authority
    address owner;                // Current token holder
    CreditStatus status;          // ACTIVE | LISTED | RETIRED
    uint256 priceEth;             // Listing price in Wei (0 if not listed)
    string ipfsMetadataHash;      // IPFS CID containing ISO 14064-2 audit proofs
    string methodology;           // UNFCCC / Gold Standard methodology (e.g. ACM0002)
    uint256 createdAt;            // Block timestamp of minting
    
    // Retirement Attributes
    address retiredBy;            // Wallet executing irreversible burn
    string retirementBeneficiary; // Entity claiming climate neutrality
    string retirementReason;      // ESG / Scope 1-3 corporate justification
    uint256 retirementTimestamp;  // Timestamp of permanent retirement
    bytes32 certificateHash;      // Unique cryptographic proof hash
}
```

---

## 11. End-to-End Lifecycles & Workflows

### A. Issuance Workflow
```
[MRV Field Audit] ──► [Authorized Verifier] ──► [issueCarbonCredit()]
                                                        │
                      ┌─────────────────────────────────┴─────────────────────────────────┐
                      ▼                                                                   ▼
       [Credit Status: ACTIVE]                                                [IPFS Metadata CID Anchored]
       [Owner: Project Developer]                                             [Emit: CreditIssued Event]
```

### B. Marketplace & Trading Workflow
```
[Credit Owner] ──► [listCreditForSale(id, price)] ──► [Status: LISTED]
                                                            │
[Buyer] ──► [buyCredit(id) + Send ETH] ────────────────────┤
                                                            ▼
                      ┌───────────────────────────────────────────────────────────────────┐
                      │ 1. Verify msg.value == listingPrice                               │
                      │ 2. Transfer ETH to Seller (Atomic CEI)                            │
                      │ 3. Transfer Asset Ownership to Buyer                              │
                      │ 4. Transition Status: LISTED -> ACTIVE                            │
                      │ 5. Reset listingPrice = 0                                         │
                      │ 6. Emit CreditPurchased event & update Provenance                 │
                      └───────────────────────────────────────────────────────────────────┘
```

### C. Retirement Workflow (Terminal Burning)
```
[Token Holder] ──► [retireCredit(id, Beneficiary, Reason)]
                          │
                          ▼
       ┌────────────────────────────────────────────────────────┐
       │ 1. Verify caller is current owner                      │
       │ 2. Verify status != RETIRED                            │
       │ 3. Transition Status -> RETIRED                        │
       │ 4. Compute Keccak-256 Certificate Proof Hash           │
       │ 5. Inscribe Beneficiary & ESG Reason on Ledger         │
       │ 6. Lock token permanently from further transfers/sales │
       │ 7. Emit CreditRetired event                            │
       └────────────────────────────────────────────────────────┘
```

---

## 12. Smart Contract Functions Reference

### Administrative Functions
- `registerIssuer(address issuer, string name, string accreditationDetails)`
  - *Modifiers*: `onlyOwner`
  - *Description*: Authorizes an accredited carbon registry auditor to mint credits.
- `revokeIssuer(address issuer)`
  - *Modifiers*: `onlyOwner`
  - *Description*: Disables minting permissions for non-compliant or compromised issuers.

### Issuance Functions
- `issueCarbonCredit(string projectTitle, string projectType, string country, string location, uint256 vintageYear, uint256 tonnesCO2e, string ipfsHash, string methodology, address initialOwner)`
  - *Modifiers*: `onlyAuthorizedIssuer`
  - *Description*: Mints a verified carbon credit batch and assigns it to the project owner.

### Marketplace & Trading Functions
- `listCreditForSale(uint256 creditId, uint256 priceEth)`
  - *Modifiers*: `onlyCreditOwner(creditId)`
  - *Description*: Places an active credit on the secondary market orderbook. Reverts if already retired.
- `cancelListing(uint256 creditId)`
  - *Modifiers*: `onlyCreditOwner(creditId)`
  - *Description*: Removes credit from the market and restores status to `ACTIVE`.
- `buyCredit(uint256 creditId)`
  - *Modifiers*: `payable`
  - *Description*: Executes atomic purchase. Transfers ETH to seller and ownership to buyer.
- `transferCredit(uint256 creditId, address recipient)`
  - *Modifiers*: `onlyCreditOwner(creditId)`
  - *Description*: Directly transfers carbon credit to another wallet without marketplace listing.

### Retirement & Verification Functions
- `retireCredit(uint256 creditId, string beneficiary, string reason)`
  - *Modifiers*: `onlyCreditOwner(creditId)`
  - *Description*: Permanently burns the carbon credit to claim verified carbon neutrality.
- `getCredit(uint256 creditId) external view returns (CarbonCredit)`
  - *Description*: Retrieves full on-chain attributes for a credit batch.
- `verifyCertificate(bytes32 certHash) external view returns (bool, uint256, string, address)`
  - *Description*: Public cryptographic verification endpoint for retirement certificates.

---

## 13. Smart Contract Events

```solidity
event IssuerRegistered(address indexed issuerAddress, string name, uint256 timestamp);
event IssuerRevoked(address indexed issuerAddress, uint256 timestamp);
event CreditIssued(uint256 indexed creditId, string tokenId, address indexed issuer, address indexed owner, uint256 tonnesCO2e);
event CreditListed(uint256 indexed creditId, address indexed seller, uint256 priceEth);
event ListingCancelled(uint256 indexed creditId, address indexed seller);
event CreditPurchased(uint256 indexed creditId, address indexed previousOwner, address indexed newOwner, uint256 priceEth);
event CreditTransferred(uint256 indexed creditId, address indexed from, address indexed to);
event CreditRetired(uint256 indexed creditId, address indexed retiredBy, string beneficiary, bytes32 certificateHash);
```

---

## 14. Security Controls & Invariants

1. **Reentrancy Protection**: State updates occur strictly before external ETH value transfers using the Checks-Effects-Interactions (CEI) design pattern.
2. **Wash-Trading Defense**: `buyCredit()` contains a strict assertion `if (credits[creditId].owner == msg.sender) revert SelfPurchaseNotAllowed();`.
3. **Zero-Value Listing Guard**: Precludes listing assets at 0.00 ETH to prevent accidental asset forfeiture.
4. **Terminal Retirement Invariant**: Once status transitions to `RETIRED`, `listCreditForSale()`, `transferCredit()`, and `buyCredit()` unconditionally revert with `CreditAlreadyRetired()`.
5. **Role-Gated Minting**: Unregistered external addresses calling `issueCarbonCredit()` are rejected with `NotAuthorizedIssuer()`.

---

## 15. Security Negative Testing Matrix

The embedded **Security Lab** directly verifies that invalid or malicious EVM transactions revert as specified:

| Test ID | Attack Scenario | Caller / Target | Expected Solidity Revert | Status |
|---|---|---|---|---|
| **#1** | Unauthorized Mint Attempt | Account 5 (Unregistered) | `NotAuthorizedIssuer()` | **PASS** |
| **#2** | Non-Owner Marketplace Listing | Account 4 (Non-owner) | `NotCreditOwner()` | **PASS** |
| **#3** | Zero-Price Listing Attempt | Account 3 (Owner, 0.0 ETH) | `InvalidListingPrice()` | **PASS** |
| **#4** | Self-Purchase / Wash Trade | Account 3 (Owner on own asset) | `SelfPurchaseNotAllowed()` | **PASS** |
| **#5** | Purchase Unlisted / Inactive Credit | Account 4 (Credit in ACTIVE status) | `ListingInactive()` | **PASS** |
| **#6** | Non-Owner Retirement Attempt | Account 5 (Unauthorized) | `NotCreditOwner()` | **PASS** |
| **#7** | Transfer Already-Retired Credit | Account 4 (Credit #3 - RETIRED) | `CreditAlreadyRetired()` | **PASS** |
| **#8** | Re-List Burned Credit on Market | Account 4 (Credit #3 - RETIRED) | `CreditAlreadyRetired()` | **PASS** |
| **#9** | Double-Purchase Race Condition | Account 4 (Second buy on settled listing) | `ListingInactive()` | **PASS** |
| **#10** | Duplicate Token ID Collision | Account 2 (Minting existing ID) | `CreditAlreadyExists()` | **PASS** |

---

## 16. Project Folder Structure

```
carbonchain/
├── contracts/
│   └── CarbonCreditTrading.sol     # Core Solidity Smart Contract (0.8.20)
├── src/
│   ├── components/
│   │   ├── AnalyticsDashboard.tsx  # Market intelligence & Recharts visualizations
│   │   ├── BlockchainExplorer.tsx  # EVM block & transaction ledger explorer
│   │   ├── ContractStudio.tsx      # Interactive ABI & Solidity code viewer
│   │   ├── CreditDetailsModal.tsx  # Comprehensive 7-tab lifecycle & IPFS modal
│   │   ├── Dashboard.tsx           # Main overview with quick stats & actions
│   │   ├── DemoWorkflow.tsx        # 16-step guided walkthrough & Auto-Demo engine
│   │   ├── HardhatTests.tsx        # Unit test suite runner & gas reporter
│   │   ├── IssuerDashboard.tsx     # Authorized verifier minting portal
│   │   ├── Marketplace.tsx         # Secondary trading orderbook & buy modal
│   │   ├── Modals.tsx              # P2P Transfer & Listing dialogue components
│   │   ├── Navbar.tsx              # Navigation & live wallet switcher
│   │   ├── Portfolio.tsx           # User holdings, active listings, and burn actions
│   │   ├── RetirementPage.tsx      # Public registry & printable certificate renderer
│   │   ├── SecurityLab.tsx         # 10 negative attack vector verification tests
│   │   ├── TransactionReceiptModal.tsx # Global EIP-formatted transaction receipt
│   │   └── VerifyCredit.tsx        # Public search & certificate validation portal
│   ├── context/
│   │   └── Web3Context.tsx         # EVM state provider, memory ledger, transaction manager
│   ├── contracts/
│   │   └── CarbonCreditTradingSol.ts # Embedded Solidity source code & ABI
│   ├── types/
│   │   └── carbon.ts               # Shared TypeScript interfaces & enums
│   ├── App.tsx                     # Main layout & routing orchestrator
│   ├── index.css                   # Global styles & Tailwind configuration
│   └── main.tsx                    # React application entry point
├── metadata.json                   # Platform configuration
├── package.json                    # Project dependencies & scripts
├── tsconfig.json                   # TypeScript compiler configuration
└── vite.config.ts                  # Vite build tool configuration
```

---

## 17. Installation & Local Development

### Prerequisites
- Node.js `v18.0.0` or higher
- npm or yarn package manager

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/carbonchain.git
cd carbonchain

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Open the application
# Navigate to http://localhost:3000 in your browser
```

### Production Build & Linting

```bash
# Run TypeScript type checks
npm run lint

# Build production bundle to dist/
npm run build
```

---

## 18. Testing & Hardhat Execution

CARBONCHAIN includes an embedded, high-fidelity test runner executing **23 unit test scenarios** covering every aspect of contract functionality:

```bash
# Run complete test suite simulation in UI
Navigate to 'Hardhat Tests' tab -> Click 'Run All 23 Unit Tests'
```

### Coverage Summary
- **Deployment & Ownership**: 3 Tests (100% Pass)
- **Issuer Registration & RBAC**: 4 Tests (100% Pass)
- **Issuance & Metadata Validation**: 4 Tests (100% Pass)
- **Marketplace Orderbook & Escrow**: 5 Tests (100% Pass)
- **Peer-to-Peer Transfers**: 3 Tests (100% Pass)
- **Permanent Retirement & Certificates**: 4 Tests (100% Pass)

---

## 19. Sample Seed Data

The platform comes pre-seeded with realistic, academic-standard carbon credit records:

| Token ID | Project Name | Sector | Country | Vintage | Volume | Methodology | Status |
|---|---|---|---|---|---|---|---|
| **CC-2026-001** | Rajasthan Solar Farm | Solar Energy | India | 2026 | 50 tCO2e | ACM0002 | `ACTIVE` |
| **CC-2025-002** | Gujarat Wind Energy Project | Wind Energy | India | 2025 | 75 tCO2e | ACM0002 | `LISTED` (1.5 ETH) |
| **CC-2026-003** | Amazon Reforestation Initiative | Forestry | Brazil | 2026 | 100 tCO2e | VM0007 | `RETIRED` |
| **CC-2025-004** | Kenya Clean Cookstove Program | Community | Kenya | 2025 | 40 tCO2e | GS TPDD | `ACTIVE` |
| **CC-2026-005** | Blue Carbon Mangrove Restoration | Blue Carbon | Indonesia | 2026 | 60 tCO2e | VM0033 | `LISTED` (1.8 ETH) |

---

## 20. Real-World Carbon Market Considerations & Limitations

While blockchain ensures infallible digital accounting, real-world deployment requires understanding the boundary between on-chain ledgers and physical ecosystems:

### What Blockchain Verifies Infallibly:
- ✅ Immutable ownership lineage (who owns what token at any block).
- ✅ Prevention of double-selling within the digital registry.
- ✅ Atomic, non-custodial delivery-versus-payment (DvP) trade settlement.
- ✅ Permanent, cryptographically sealed retirement records.

### Real-World Off-Chain Dependencies (The "Oracle Problem"):
- ⚠️ **Physical Additionality**: Proving a tree was actually planted requires satellite remote sensing, LiDAR, and independent accredited auditors (MRV).
- ⚠️ **Permanence & Reversal Risk**: Natural events (e.g., forest wildfires) require buffer-pool reserves.
- ⚠️ **Cross-Registry Harmonization**: Off-chain coordination between Verra, Gold Standard, and national UNFCCC Article 6 registries is necessary to prevent cross-registry double-issuance.

---

## 20. Screenshots & UI Showcase

The following screenshots demonstrate the major workflows and user-facing modules of the **CARBONCHAIN** academic blockchain simulator. Store these files in the repository under `images/1.png` through `images/8.png`.

### 20.1 Protocol Dashboard Overview

The main governance dashboard summarizes total carbon minted, active supply, marketplace liquidity, retired offsets, and quick actions for issuing credits or browsing the market.

![CARBONCHAIN Protocol Dashboard](images/1.png)

### 20.2 Accredited Verifiers & Registry Directory

The verifier registry shows authorized issuer organizations, wallet addresses, accreditation identifiers, minted batches, total tonnes, registry status, and governance actions such as impersonation or revocation in the simulation.

![Accredited Verifiers and Registry Directory](images/2.png)

### 20.3 Decentralized Carbon Marketplace

The marketplace provides searchable and filterable carbon-credit listings with project type, vintage, price ordering, available volume, active buyer wallet context, and atomic test-ETH purchase workflows.

![Decentralized Carbon Marketplace](images/3.png)

### 20.4 Issuer Governance & Carbon Credit Issuance

The issuance portal combines Admin issuer governance with the authorized issuer minting workflow, including project metadata, sector, country, vintage, tonnes CO2e, methodology, simulated verification body, and project developer information.

![Issuer Governance and Carbon Credit Issuance](images/4.png)

### 20.5 Immutable Proof-of-Retirement Registry

The public retirement registry presents permanently retired credit batches, total retired CO2e, unique beneficiaries, latest retirement records, searchable certificate hashes, and irreversible retirement status.

![Immutable Proof of Retirement Registry](images/5.png)

### 20.6 Decentralized Carbon Market Analytics

The analytics dashboard provides live protocol metrics including total minted volume, retired carbon, market liquidity, average price per tonne, orderbook value, and issuer/verifier counts.

![Decentralized Carbon Market Analytics](images/6.png)

### 20.7 Carbon Lifecycle & Project Sector Analytics

Interactive charts visualize cumulative lifecycle dynamics across EVM blocks and the distribution of carbon volume across solar, wind, reforestation, clean-cookstove, and blue-carbon projects.

![Carbon Lifecycle and Project Sector Analytics](images/7.png)

### 20.8 Geographic, Vintage & On-Chain Audit Analytics

The analytics suite also provides geographic volume distribution, vintage-year analysis, and a searchable on-chain event log for governance, issuance, marketplace, transfer, and retirement events.

![Geographic Vintage and On Chain Audit Analytics](images/8.png)

### Screenshot Summary

| Image | Module | Demonstrates |
|---|---|---|
| `1.png` | Overview | Protocol metrics, supply, listings, retirements, quick actions |
| `2.png` | Verifier Registry | Authorized issuers, accreditation, minting totals, governance |
| `3.png` | Marketplace | Search, filters, listings, buyer context, trading |
| `4.png` | Issue Credits | Admin authorization and carbon-credit minting workflow |
| `5.png` | Retirement Registry | Permanent retirement, beneficiaries, certificate search |
| `6.png` | Analytics | Core market and protocol KPIs |
| `7.png` | Analytics Charts | Lifecycle dynamics and project-sector distribution |
| `8.png` | Analytics & Audit | Geographic/vintage charts and on-chain event log |

---

## 21. Future Improvements

- **ERC-1155 Fractionalization**: Enabling micro-offsets for retail e-commerce checkout integration.
- **Automated Satellite Oracle Ingestion**: Chainlink oracle integration to verify biomass density before minting tokens.
- **Layer-2 Gas Optimization**: Deployment to Arbitrum or Polygon for sub-cent transaction costs.
- **Cross-Chain Bridge Protocols**: Interoperability with other environmental asset networks via CCIP.

---

## 22. Learning Outcomes

1. **Smart Contract Architecture**: Implementing complex state machines, custom modifiers, and EVM gas optimization.
2. **Web3 State Synchronization**: Bridging reactive UI states with asynchronous blockchain transaction lifecycles.
3. **Decentralized Finance (DeFi) Principles**: Non-custodial escrow, peer-to-peer settlement, and double-spend protection.
4. **Environmental Informatics**: Translating ISO 14064-2 and GHG Protocol standards into cryptographic data structures.

---

## 23. Educational Disclaimer

> **ACADEMIC SIMULATION DISCLAIMER**: CARBONCHAIN is an educational and portfolio demonstration platform. All tokenized carbon credits, projects, verification documents, wallet addresses, balances, marketplace transactions, and retirement certificates are simulated within an academic EVM environment. They do not represent legally binding carbon offset claims or financial securities.

---


# 👩‍💻 Author

## Jui Ramteke

**GitHub:**  
https://github.com/Jui-Ramteke

**LinkedIn:**  
https://www.linkedin.com/in/jui-ramteke/

**Instagram:**  
https://www.instagram.com/jui_ramteke_/
