import { Router, type IRouter, type Request, type Response } from "express";
import { db, feedbackTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

function serializeFeedback(f: typeof feedbackTable.$inferSelect) {
  return {
    ...f,
    createdAt: f.createdAt.toISOString(),
  };
}

const clean = (v: unknown) =>
  typeof v === "string" && v.trim().length > 0 ? v.trim() : null;

// GET /feedback — list submissions (newest first)
router.get("/feedback", async (_req: Request, res: Response) => {
  const rows = await db.select().from(feedbackTable).orderBy(desc(feedbackTable.createdAt));
  res.json(rows.map(serializeFeedback));
});

// POST /feedback — create a submission
router.post("/feedback", async (req: Request, res: Response) => {
  const { liked, confused, bugs, features } = req.body ?? {};
  const values = {
    liked: clean(liked),
    confused: clean(confused),
    bugs: clean(bugs),
    features: clean(features),
  };
  if (!values.liked && !values.confused && !values.bugs && !values.features) {
    res.status(400).json({ error: "Please fill in at least one field." });
    return;
  }
  const [row] = await db.insert(feedbackTable).values(values).returning();
  res.status(201).json(serializeFeedback(row));
});

export default router;
