import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  charactersTable,
  characterImagesTable,
  promptsTable,
  timelineEventsTable,
  relationshipsTable,
} from "@workspace/db";
import { eq, ilike, and } from "drizzle-orm";
import {
  GetCharacterParams,
  UpdateCharacterParams,
  UpdateCharacterBody,
  DeleteCharacterParams,
  DuplicateCharacterParams,
  ToggleArchiveCharacterParams,
  GetMasterPromptParams,
  ListCharactersQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeCharacter(c: typeof charactersTable.$inferSelect) {
  return {
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

function serializeImage(img: typeof characterImagesTable.$inferSelect) {
  return {
    ...img,
    createdAt: img.createdAt.toISOString(),
  };
}

function serializePrompt(p: typeof promptsTable.$inferSelect) {
  return {
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

function serializeEvent(e: typeof timelineEventsTable.$inferSelect) {
  return {
    ...e,
    createdAt: e.createdAt.toISOString(),
  };
}

function serializeRelationship(r: typeof relationshipsTable.$inferSelect) {
  return {
    ...r,
    createdAt: r.createdAt.toISOString(),
  };
}

function buildMasterPrompt(c: typeof charactersTable.$inferSelect): string {
  const parts: string[] = [];
  parts.push(`Character Name: ${c.name}`);
  if (c.age) parts.push(`Age: ${c.age}`);
  if (c.gender) parts.push(`Gender: ${c.gender}`);
  if (c.physicalAppearance) parts.push(`Physical Appearance: ${c.physicalAppearance}`);
  if (c.personalityTraits) parts.push(`Personality Traits: ${c.personalityTraits}`);
  if (c.backstory) parts.push(`Backstory: ${c.backstory}`);
  if (c.voiceInfo) parts.push(`Voice: ${c.voiceInfo}`);
  if (c.catchphrases) parts.push(`Catchphrases: ${c.catchphrases}`);
  if (c.consistentFeatures) parts.push(`Consistent Features: ${c.consistentFeatures}`);
  if (c.variableElements) parts.push(`Variable Styling: ${c.variableElements}`);
  return parts.join(". ");
}

router.get("/characters/stats", async (_req, res) => {
  const all = await db.select().from(charactersTable);
  const total = all.length;
  const active = all.filter((c) => c.status === "active").length;
  const archived = all.filter((c) => c.status === "archived").length;
  const recentCharacters = all
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5)
    .map(serializeCharacter);
  res.json({ total, active, archived, recentCharacters });
});

router.get("/characters", async (req, res) => {
  const parsed = ListCharactersQueryParams.safeParse(req.query);
  const search = parsed.success ? parsed.data.search : undefined;
  const status = parsed.success ? parsed.data.status : undefined;

  let results = await db.select().from(charactersTable);

  if (status) {
    results = results.filter((c) => c.status === status);
  }
  if (search) {
    const lower = search.toLowerCase();
    results = results.filter((c) => c.name.toLowerCase().includes(lower));
  }

  results.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  res.json(results.map(serializeCharacter));
});

router.post("/characters", async (req, res) => {
  const body = req.body;
  if (!body.name || typeof body.name !== "string") {
    res.status(400).json({ error: "name is required" });
    return;
  }
  const [character] = await db
    .insert(charactersTable)
    .values({
      name: body.name,
      age: body.age ?? null,
      gender: body.gender ?? null,
      profileImageUrl: body.profileImageUrl ?? null,
      physicalAppearance: body.physicalAppearance ?? null,
      personalityTraits: body.personalityTraits ?? null,
      backstory: body.backstory ?? null,
      voiceInfo: body.voiceInfo ?? null,
      catchphrases: body.catchphrases ?? null,
      consistentFeatures: body.consistentFeatures ?? null,
      variableElements: body.variableElements ?? null,
    })
    .returning();
  res.status(201).json(serializeCharacter(character));
});

router.get("/characters/:id", async (req, res) => {
  const params = GetCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [character] = await db
    .select()
    .from(charactersTable)
    .where(eq(charactersTable.id, params.data.id));
  if (!character) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const [images, prompts, events, relationships] = await Promise.all([
    db.select().from(characterImagesTable).where(eq(characterImagesTable.characterId, character.id)),
    db.select().from(promptsTable).where(eq(promptsTable.characterId, character.id)),
    db.select().from(timelineEventsTable).where(eq(timelineEventsTable.characterId, character.id)),
    db.select().from(relationshipsTable).where(eq(relationshipsTable.characterId, character.id)),
  ]);
  res.json({
    ...serializeCharacter(character),
    images: images.map(serializeImage),
    prompts: prompts.map(serializePrompt),
    events: events.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(serializeEvent),
    relationships: relationships.map(serializeRelationship),
  });
});

router.patch("/characters/:id", async (req, res) => {
  const params = UpdateCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const body = UpdateCharacterBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const [updated] = await db
    .update(charactersTable)
    .set({ ...body.data, updatedAt: new Date() })
    .where(eq(charactersTable.id, params.data.id))
    .returning();
  res.json(serializeCharacter(updated));
});

router.delete("/characters/:id", async (req, res) => {
  const params = DeleteCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await db.delete(charactersTable).where(eq(charactersTable.id, params.data.id));
  res.status(204).send();
});

router.post("/characters/:id/duplicate", async (req, res) => {
  const params = DuplicateCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const { id, createdAt, updatedAt, ...rest } = existing;
  const [duplicate] = await db
    .insert(charactersTable)
    .values({ ...rest, name: `${rest.name} (Copy)`, status: "active" })
    .returning();
  res.status(201).json(serializeCharacter(duplicate));
});

router.patch("/characters/:id/archive", async (req, res) => {
  const params = ToggleArchiveCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const newStatus = existing.status === "active" ? "archived" : "active";
  const [updated] = await db
    .update(charactersTable)
    .set({ status: newStatus, updatedAt: new Date() })
    .where(eq(charactersTable.id, params.data.id))
    .returning();
  res.json(serializeCharacter(updated));
});

router.patch("/characters/:id/images/:imageId", async (req, res) => {
  const characterId = Number(req.params.id);
  const imageId = Number(req.params.imageId);
  if (!characterId || !imageId) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const body = req.body as { role?: string; label?: string };
  const [existing] = await db
    .select()
    .from(characterImagesTable)
    .where(and(eq(characterImagesTable.id, imageId), eq(characterImagesTable.characterId, characterId)));
  if (!existing) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  // If setting to "official", demote any other "official" image to "reference"
  if (body.role === "official") {
    await db
      .update(characterImagesTable)
      .set({ role: "reference" })
      .where(and(eq(characterImagesTable.characterId, characterId), eq(characterImagesTable.role, "official")));
  }
  const updateFields: Record<string, string> = {};
  if (body.role) updateFields.role = body.role;
  if (typeof body.label === "string") updateFields.label = body.label;
  const [updated] = await db
    .update(characterImagesTable)
    .set(updateFields)
    .where(eq(characterImagesTable.id, imageId))
    .returning();
  res.json(serializeImage(updated));
});

router.get("/characters/:id/master-prompt", async (req, res) => {
  const params = GetMasterPromptParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [character] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!character) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json({ characterId: character.id, prompt: buildMasterPrompt(character) });
});

export default router;
