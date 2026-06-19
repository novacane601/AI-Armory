import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { relationshipsTable, charactersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListRelationshipsParams,
  CreateRelationshipParams,
  CreateRelationshipBody,
  UpdateRelationshipParams,
  UpdateRelationshipBody,
  DeleteRelationshipParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(r: typeof relationshipsTable.$inferSelect) {
  return { ...r, createdAt: r.createdAt.toISOString() };
}

router.get("/characters/:id/relationships", async (req, res) => {
  const params = ListRelationshipsParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const rels = await db.select().from(relationshipsTable).where(eq(relationshipsTable.characterId, params.data.id));
  res.json(rels.map(serialize));
});

router.post("/characters/:id/relationships", async (req, res) => {
  const params = CreateRelationshipParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = CreateRelationshipBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }
  const [char] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!char) { res.status(404).json({ error: "Not found" }); return; }
  const [rel] = await db.insert(relationshipsTable).values({ characterId: params.data.id, relatedCharacterId: body.data.relatedCharacterId ?? null, relatedCharacterName: body.data.relatedCharacterName, relationshipType: body.data.relationshipType, description: body.data.description ?? null }).returning();
  res.status(201).json(serialize(rel));
});

router.patch("/characters/:id/relationships/:relId", async (req, res) => {
  const params = UpdateRelationshipParams.safeParse({ id: Number(req.params.id), relId: Number(req.params.relId) });
  if (!params.success) { res.status(400).json({ error: "Invalid params" }); return; }
  const body = UpdateRelationshipBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }
  const [existing] = await db.select().from(relationshipsTable).where(and(eq(relationshipsTable.id, params.data.relId), eq(relationshipsTable.characterId, params.data.id)));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [updated] = await db.update(relationshipsTable).set(body.data).where(eq(relationshipsTable.id, params.data.relId)).returning();
  res.json(serialize(updated));
});

router.delete("/characters/:id/relationships/:relId", async (req, res) => {
  const params = DeleteRelationshipParams.safeParse({ id: Number(req.params.id), relId: Number(req.params.relId) });
  if (!params.success) { res.status(400).json({ error: "Invalid params" }); return; }
  const [existing] = await db.select().from(relationshipsTable).where(and(eq(relationshipsTable.id, params.data.relId), eq(relationshipsTable.characterId, params.data.id)));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  await db.delete(relationshipsTable).where(eq(relationshipsTable.id, params.data.relId));
  res.status(204).send();
});

export default router;
