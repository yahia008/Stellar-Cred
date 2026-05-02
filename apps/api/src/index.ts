import express from "express";
import cors from "cors";
import "dotenv/config";
import loanRoutes from "./routes/loans";
import reputationRoutes from "./routes/reputation";
import userRoutes from "./routes/users";
import endorsementRoutes from "./routes/endorsements";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/loans", loanRoutes);
app.use("/reputation", reputationRoutes);
app.use("/users", userRoutes);
app.use("/endorsements", endorsementRoutes);

if (require.main === module) {
  const PORT = process.env.PORT ?? 3001;
  app.listen(PORT, () => console.log(`API listening on :${PORT}`));
}
