import { Router, type IRouter, type Request, type Response } from "express";
import { ToggleSaveJobBody } from "@workspace/api-zod";
import { db, xcanJobsTable } from "@workspace/db";
import { eq, ilike, and, or, desc, type SQL } from "drizzle-orm";

const router: IRouter = Router();

function serialize(j: typeof xcanJobsTable.$inferSelect) {
  return { ...j, postedAt: j.postedAt.toISOString() };
}

// GET /jobs
router.get("/jobs", async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;
  const type = typeof req.query.type === "string" ? req.query.type : undefined;
  const savedOnly = req.query.saved === "true";

  const filters: SQL[] = [];
  if (type && type !== "all") filters.push(eq(xcanJobsTable.type, type));
  if (savedOnly) filters.push(eq(xcanJobsTable.saved, true));
  if (search) {
    const like = `%${search}%`;
    const matches = or(
      ilike(xcanJobsTable.title, like),
      ilike(xcanJobsTable.company, like),
      ilike(xcanJobsTable.location, like),
    );
    if (matches) filters.push(matches);
  }

  const rows = await db
    .select()
    .from(xcanJobsTable)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(xcanJobsTable.postedAt));

  res.json(rows.map(serialize));
});

// GET /jobs/:id
router.get("/jobs/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const [row] = await db.select().from(xcanJobsTable).where(eq(xcanJobsTable.id, id));
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serialize(row));
});

// PATCH /jobs/:id/save
router.patch("/jobs/:id/save", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = ToggleSaveJobBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "saved is required" }); return; }

  const [existing] = await db.select().from(xcanJobsTable).where(eq(xcanJobsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }

  const [updated] = await db
    .update(xcanJobsTable)
    .set({ saved: body.data.saved })
    .where(eq(xcanJobsTable.id, id))
    .returning();
  res.json(serialize(updated));
});

export default router;
