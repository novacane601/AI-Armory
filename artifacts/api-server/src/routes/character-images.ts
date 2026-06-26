import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { characterImagesTable, charactersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListCharacterImagesParams,
  AddCharacterImageParams,
  AddCharacterImageBody,
  DeleteCharacterImageParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(img: typeof characterImagesTable.$inferSelect) {
  return { ...img, createdAt: img.createdAt.toISOString() };
}

router.get("/characters/:id/images", async (req, res) => {
  const params = ListCharacterImagesParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const images = await db.select().from(characterImagesTable).where(eq(characterImagesTable.characterId, params.data.id));
  res.json(images.map(serialize));
});

router.post("/characters/:id/images", async (req, res) => {
  const params = AddCharacterImageParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = AddCharacterImageBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }
  const [char] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!char) { res.status(404).json({ error: "Not found" }); return; }
  const [image] = await db.insert(characterImagesTable).values({ characterId: params.data.id, url: body.data.url, label: body.data.label ?? null, role: body.data.role ?? "reference" }).returning();
  res.status(201).json(serialize(image));
});

router.delete("/characters/:id/images/:imageId", async (req, res) => {
  const params = DeleteCharacterImageParams.safeParse({ id: Number(req.params.id), imageId: Number(req.params.imageId) });
  if (!params.success) { res.status(400).json({ error: "Invalid params" }); return; }
  const [image] = await db.select().from(characterImagesTable).where(and(eq(characterImagesTable.id, params.data.imageId), eq(characterImagesTable.characterId, params.data.id)));
  if (!image) { res.status(404).json({ error: "Not found" }); return; }
  await db.delete(characterImagesTable).where(eq(characterImagesTable.id, params.data.imageId));
  res.status(204).send();
});

export default router;
