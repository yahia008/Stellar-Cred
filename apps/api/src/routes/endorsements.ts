import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { addEndorsement, getEndorsementsFor } from "../services/endorsementService";

const router = Router();

// POST /endorsements  — endorse another user
router.post("/", requireAuth, (req, res) => {
  const endorser = (req as any).pubkey as string;
  const { borrower_pubkey } = req.body as { borrower_pubkey: string };
  if (!borrower_pubkey) { res.status(400).json({ error: "borrower_pubkey required" }); return; }
  try {
    res.status(201).json(addEndorsement(endorser, borrower_pubkey));
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// GET /endorsements/:pubkey  — list endorsements for a user
router.get("/:pubkey", requireAuth, (req, res) => {
  res.json(getEndorsementsFor(req.params.pubkey));
});

export default router;
