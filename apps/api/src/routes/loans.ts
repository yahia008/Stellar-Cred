import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  createLoan,
  getLoan,
  getLoansByBorrower,
  updateStatus,
} from "../services/loanService";
import { computeScore, isEligible } from "../services/reputationService";

const router = Router();

// POST /loans  — request a loan
router.post("/", requireAuth, async (req, res) => {
  const pubkey = (req as any).pubkey as string;
  const { amount, duration_days } = req.body as {
    amount: number;
    duration_days: number;
  };

  if (!amount || amount <= 0 || !duration_days || duration_days <= 0) {
    res.status(400).json({ error: "amount and duration_days must be positive" });
    return;
  }

  const result = await computeScore(pubkey);
  if (!isEligible(result.score)) {
    res.status(403).json({ error: "Credit score too low", score: result.score });
    return;
  }

  const loan = createLoan(pubkey, amount, duration_days);
  res.status(201).json(loan);
});

// GET /loans/:id
router.get("/:id", requireAuth, (req, res) => {
  const loan = getLoan(req.params.id);
  if (!loan) { res.status(404).json({ error: "Not found" }); return; }
  res.json(loan);
});

// GET /loans  — list caller's loans
router.get("/", requireAuth, (req, res) => {
  const pubkey = (req as any).pubkey as string;
  res.json(getLoansByBorrower(pubkey));
});

// PATCH /loans/:id/repay
router.patch("/:id/repay", requireAuth, (req, res) => {
  try {
    res.json(updateStatus(req.params.id, "repaid"));
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

export default router;
