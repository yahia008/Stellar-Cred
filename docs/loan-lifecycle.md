# Loan Lifecycle

```
REQUESTED → APPROVED → ACTIVE → REPAID
                ↓                  ↓
            REJECTED           DEFAULTED
```

## States
- **REQUESTED** — Borrower submits loan request
- **APPROVED** — Score ≥ threshold, credit asset issued
- **REJECTED** — Score too low or limit exceeded
- **ACTIVE** — Funds disbursed, repayment clock running
- **REPAID** — Full repayment received, score boosted
- **DEFAULTED** — Missed deadline, score slashed, endorsers penalized
