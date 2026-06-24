import { Router, type IRouter, type Request, type Response } from "express";
import { db, xcanResourcesTable } from "@workspace/db";
import { eq, ilike, and, or, type SQL } from "drizzle-orm";

const router: IRouter = Router();

function serialize(r: typeof xcanResourcesTable.$inferSelect) {
  return { ...r, createdAt: r.createdAt.toISOString() };
}

// GET /resources
router.get("/resources", async (req: Request, res: Response) => {
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;

  const filters: SQL[] = [];
  if (category && category !== "all") filters.push(eq(xcanResourcesTable.category, category));
  if (search) {
    const like = `%${search}%`;
    const matches = or(
      ilike(xcanResourcesTable.title, like),
      ilike(xcanResourcesTable.description, like),
    );
    if (matches) filters.push(matches);
  }

  const rows = await db
    .select()
    .from(xcanResourcesTable)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(xcanResourcesTable.title);

  res.json(rows.map(serialize));
});

// GET /resources/:id
router.get("/resources/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const [row] = await db.select().from(xcanResourcesTable).where(eq(xcanResourcesTable.id, id));
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serialize(row));
});

export default router;
