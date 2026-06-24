import { Router, type IRouter, type Request, type Response } from "express";
import { CreateGoalBody, UpdateGoalBody } from "@workspace/api-zod";
import { db, xcanGoalsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

function serialize(g: typeof xcanGoalsTable.$inferSelect) {
  return { ...g, createdAt: g.createdAt.toISOString() };
}

function clampProgress(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

// GET /goals
router.get("/goals", async (_req: Request, res: Response) => {
  const rows = await db.select().from(xcanGoalsTable).orderBy(desc(xcanGoalsTable.id));
  res.json(rows.map(serialize));
});

// POST /goals
router.post("/goals", async (req: Request, res: Response) => {
  const body = CreateGoalBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "title is required" }); return; }
  const [row] = await db
    .insert(xcanGoalsTable)
    .values({
      title: body.data.title,
      description: body.data.description ?? null,
      category: body.data.category ?? null,
      targetDate: body.data.targetDate ?? null,
    })
    .returning();
  res.status(201).json(serialize(row));
});

// PATCH /goals/:id
router.patch("/goals/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = UpdateGoalBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }

  const [existing] = await db.select().from(xcanGoalsTable).where(eq(xcanGoalsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }

  const updates: Partial<typeof xcanGoalsTable.$inferInsert> = {};
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.description !== undefined) updates.description = body.data.description;
  if (body.data.category !== undefined) updates.category = body.data.category;
  if (body.data.targetDate !== undefined) updates.targetDate = body.data.targetDate;
  if (body.data.progress !== undefined) updates.progress = clampProgress(body.data.progress);
  if (body.data.status !== undefined) updates.status = body.data.status;

  // Auto-complete: progress 100 implies completed, and vice versa
  if (updates.progress === 100 && updates.status === undefined) updates.status = "completed";
  if (updates.status === "completed" && updates.progress === undefined) updates.progress = 100;

  const [updated] = await db
    .update(xcanGoalsTable)
    .set(updates)
    .where(eq(xcanGoalsTable.id, id))
    .returning();
  res.json(serialize(updated));
});

// DELETE /goals/:id
router.delete("/goals/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(xcanGoalsTable).where(eq(xcanGoalsTable.id, id));
  res.status(204).send();
});

export default router;
