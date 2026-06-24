import { Router, type IRouter, type Request, type Response } from "express";
import { CreateChecklistItemBody, UpdateChecklistItemBody } from "@workspace/api-zod";
import { db, xcanChecklistTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router: IRouter = Router();

function serialize(c: typeof xcanChecklistTable.$inferSelect) {
  return { ...c, createdAt: c.createdAt.toISOString() };
}

// GET /checklist
router.get("/checklist", async (_req: Request, res: Response) => {
  const rows = await db.select().from(xcanChecklistTable).orderBy(asc(xcanChecklistTable.id));
  res.json(rows.map(serialize));
});

// POST /checklist
router.post("/checklist", async (req: Request, res: Response) => {
  const body = CreateChecklistItemBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "title is required" }); return; }
  const [row] = await db
    .insert(xcanChecklistTable)
    .values({
      title: body.data.title,
      description: body.data.description ?? null,
      category: body.data.category ?? "General",
    })
    .returning();
  res.status(201).json(serialize(row));
});

// PATCH /checklist/:id
router.patch("/checklist/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = UpdateChecklistItemBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }

  const [existing] = await db.select().from(xcanChecklistTable).where(eq(xcanChecklistTable.id, id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }

  const updates: Partial<typeof xcanChecklistTable.$inferInsert> = {};
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.description !== undefined) updates.description = body.data.description;
  if (body.data.category !== undefined) updates.category = body.data.category;
  if (body.data.completed !== undefined) updates.completed = body.data.completed;

  const [updated] = await db
    .update(xcanChecklistTable)
    .set(updates)
    .where(eq(xcanChecklistTable.id, id))
    .returning();
  res.json(serialize(updated));
});

// DELETE /checklist/:id
router.delete("/checklist/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(xcanChecklistTable).where(eq(xcanChecklistTable.id, id));
  res.status(204).send();
});

export default router;
