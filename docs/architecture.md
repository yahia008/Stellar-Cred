# Architecture

## Overview
StellarCred is a trust-based, collateral-free lending protocol on Stellar.

## Layers

```
┌─────────────────────────────────────┐
│           Web App (Next.js)         │
├─────────────────────────────────────┤
│           API (Node.js)             │
├──────────────┬──────────────────────┤
│  Reputation  │    Trust Graph       │
│  Engine      │    (Neo4j)           │
├──────────────┴──────────────────────┤
│       Stellar SDK / Soroban         │
│  (Trustlines, Asset Issuance,       │
│   Credit Manager, Debt Token)       │
├─────────────────────────────────────┤
│   PostgreSQL (loans, users)         │
│   IPFS (score snapshots)            │
└─────────────────────────────────────┘
```

## Key Flows
1. **Onboarding** — User connects Stellar wallet, optionally completes KYC via anchor
2. **Scoring** — Reputation engine aggregates on-chain history + endorsements → score 0–1000
3. **Borrowing** — API validates score, Soroban credit-manager contract approves, USDC issued
4. **Repayment** — Borrower repays, score updated, debt token burned
5. **Default** — Score slashed, endorsers penalized, trustline reduced
