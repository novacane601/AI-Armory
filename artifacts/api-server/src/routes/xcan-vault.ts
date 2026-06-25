import { Router, type IRouter, type Request, type Response } from "express";
import { CreateVaultDocumentBody } from "@workspace/api-zod";
import { db, xcanVaultTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ObjectStorageService } from "../lib/objectStorage";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();

function serialize(d: typeof xcanVaultTable.$inferSelect) {
  return { ...d, createdAt: d.createdAt.toISOString() };
}

// GET /vault
router.get("/vault", async (_req: Request, res: Response) => {
  const rows = await db.select().from(xcanVaultTable).orderBy(desc(xcanVaultTable.id));
  res.json(rows.map(serialize));
});

// POST /vault
router.post("/vault", async (req: Request, res: Response) => {
  const body = CreateVaultDocumentBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "name and objectPath are required" }); return; }

  // Normalize the raw GCS path into a stable /objects/... entity path.
  const normalizedPath = objectStorageService.normalizeObjectEntityPath(body.data.objectPath);

  // Enforce the storage trust boundary: only accept normalized object-entity
  // paths, never arbitrary client-supplied strings.
  if (!normalizedPath.startsWith("/objects/")) {
    res.status(400).json({ error: "Invalid objectPath" });
    return;
  }

  const [row] = await db
    .insert(xcanVaultTable)
    .values({
      name: body.data.name,
      description: body.data.description ?? null,
      category: body.data.category ?? null,
      objectPath: normalizedPath,
      contentType: body.data.contentType ?? null,
      size: body.data.size ?? null,
    })
    .returning();
  res.status(201).json(serialize(row));
});

// DELETE /vault/:id
router.delete("/vault/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(xcanVaultTable).where(eq(xcanVaultTable.id, id));
  res.status(204).send();
});

export default router;
