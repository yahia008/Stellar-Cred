import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { computeScore } from "../services/reputationService";

const router = Router();

// GET /reputation/:pubkey
router.get("/:pubkey", requireAuth, async (req, res) => {
  try {
    const { pubkey } = req.params;
    const result = await computeScore(pubkey);
    res.json({ pubkey, ...result, eligible: result.score >= 500 });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
