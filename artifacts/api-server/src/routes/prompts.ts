import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { promptsTable, charactersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListPromptsParams,
  CreatePromptParams,
  CreatePromptBody,
  UpdatePromptParams,
  UpdatePromptBody,
  DeletePromptParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(p: typeof promptsTable.$inferSelect) {
  return { ...p, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() };
}

router.get("/characters/:id/prompts", async (req, res) => {
  const params = ListPromptsParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const prompts = await db.select().from(promptsTable).where(eq(promptsTable.characterId, params.data.id));
  res.json(prompts.map(serialize));
});

router.post("/characters/:id/prompts", async (req, res) => {
  const params = CreatePromptParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = CreatePromptBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }
  const [char] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!char) { res.status(404).json({ error: "Not found" }); return; }
  const [prompt] = await db.insert(promptsTable).values({ characterId: params.data.id, type: body.data.type, title: body.data.title ?? null, content: body.data.content }).returning();
  res.status(201).json(serialize(prompt));
});

router.patch("/characters/:id/prompts/:promptId", async (req, res) => {
  const params = UpdatePromptParams.safeParse({ id: Number(req.params.id), promptId: Number(req.params.promptId) });
  if (!params.success) { res.status(400).json({ error: "Invalid params" }); return; }
  const body = UpdatePromptBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }
  const [existing] = await db.select().from(promptsTable).where(and(eq(promptsTable.id, params.data.promptId), eq(promptsTable.characterId, params.data.id)));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [updated] = await db.update(promptsTable).set({ ...body.data, updatedAt: new Date() }).where(eq(promptsTable.id, params.data.promptId)).returning();
  res.json(serialize(updated));
});

router.delete("/characters/:id/prompts/:promptId", async (req, res) => {
  const params = DeletePromptParams.safeParse({ id: Number(req.params.id), promptId: Number(req.params.promptId) });
  if (!params.success) { res.status(400).json({ error: "Invalid params" }); return; }
  const [existing] = await db.select().from(promptsTable).where(and(eq(promptsTable.id, params.data.promptId), eq(promptsTable.characterId, params.data.id)));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  await db.delete(promptsTable).where(eq(promptsTable.id, params.data.promptId));
  res.status(204).send();
});

export default router;
