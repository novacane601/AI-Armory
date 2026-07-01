import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  charactersTable,
  characterImagesTable,
  characterTypesTable,
  promptsTable,
} from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import {
  GetCharacterParams,
  UpdateCharacterParams,
  UpdateCharacterBody,
  DeleteCharacterParams,
  DuplicateCharacterParams,
  RecordCharacterUseParams,
  ToggleFavoriteCharacterParams,
  GetMasterPromptParams,
  ListCharactersQueryParams,
} from "@workspace/api-zod";
import { setCharacterTags, getCharacterTags } from "./types-tags";

const router: IRouter = Router();

type CharType = { id: number; name: string; isDefault: boolean } | null;
type CharTag = { id: number; name: string };

function serializeCharacter(
  c: typeof charactersTable.$inferSelect,
  type: CharType = null,
  tags: CharTag[] = []
) {
  return {
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
    type,
    tags,
  };
}

function serializeImage(img: typeof characterImagesTable.$inferSelect) {
  return { ...img, createdAt: img.createdAt.toISOString() };
}

function serializePrompt(p: typeof promptsTable.$inferSelect) {
  return { ...p, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() };
}

async function resolveType(typeId: number | null | undefined): Promise<CharType> {
  if (!typeId) return null;
  const [t] = await db.select().from(characterTypesTable).where(eq(characterTypesTable.id, typeId));
  return t ? { id: t.id, name: t.name, isDefault: t.isDefault } : null;
}

function buildMasterPrompt(
  c: typeof charactersTable.$inferSelect,
  type: CharType,
  tags: CharTag[]
): string {
  const parts: string[] = [];
  parts.push(`Character Name: ${c.name}`);
  if (type) parts.push(`Character Type: ${type.name}`);
  if (tags.length) parts.push(`Tags: ${tags.map((t) => t.name).join(", ")}`);
  if (c.age) parts.push(`Age: ${c.age}`);
  if (c.gender) parts.push(`Gender: ${c.gender}`);
  if (c.physicalAppearance) parts.push(`Physical Appearance: ${c.physicalAppearance}`);
  if (c.personalityTraits) parts.push(`Personality Traits: ${c.personalityTraits}`);
  if (c.backstory) parts.push(`Backstory: ${c.backstory}`);
  if (c.voiceInfo) parts.push(`Voice: ${c.voiceInfo}`);
  if (c.catchphrases) parts.push(`Catchphrases: ${c.catchphrases}`);
  if (c.consistentFeatures) parts.push(`Visual DNA (physical features & artistic style — must stay identical in every image): ${c.consistentFeatures}`);
  if (c.variableElements) parts.push(`Variable Styling: ${c.variableElements}`);
  return parts.join(". ");
}

/* ── Stats ───────────────────────────────────────────────────────── */

router.get("/characters/stats", async (_req, res) => {
  const all = await db.select().from(charactersTable);
  res.json({ total: all.length });
});

/* ── List ────────────────────────────────────────────────────────── */

router.get("/characters", async (req, res) => {
  const parsed = ListCharactersQueryParams.safeParse(req.query);
  const search = parsed.success ? parsed.data.search : undefined;

  const rows = await db
    .select({ character: charactersTable, type: characterTypesTable })
    .from(charactersTable)
    .leftJoin(characterTypesTable, eq(charactersTable.typeId, characterTypesTable.id));

  let results = rows.map((r) => ({
    char: r.character,
    type: r.type ? { id: r.type.id, name: r.type.name, isDefault: r.type.isDefault } : null,
  }));

  if (search) {
    const lower = search.toLowerCase();
    results = results.filter((r) => r.char.name.toLowerCase().includes(lower));
  }

  // Ordering: the protected Founder pins first, then manually pinned favorites,
  // then automatic frequency of use (most-used first), with most-recently-used
  // and last-updated as tiebreakers.
  results.sort((a, b) => {
    if (a.char.isFounder !== b.char.isFounder) return a.char.isFounder ? -1 : 1;
    if (a.char.isFavorite !== b.char.isFavorite) return a.char.isFavorite ? -1 : 1;
    if (a.char.usageCount !== b.char.usageCount) return b.char.usageCount - a.char.usageCount;
    const aUsed = a.char.lastUsedAt ? a.char.lastUsedAt.getTime() : 0;
    const bUsed = b.char.lastUsedAt ? b.char.lastUsedAt.getTime() : 0;
    if (aUsed !== bUsed) return bUsed - aUsed;
    return b.char.updatedAt.getTime() - a.char.updatedAt.getTime();
  });
  res.json(results.map((r) => serializeCharacter(r.char, r.type)));
});

/* ── Create ──────────────────────────────────────────────────────── */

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
      sunoPrompt: body.sunoPrompt ?? null,
      chatgptPrompt: body.chatgptPrompt ?? null,
      klingPrompt: body.klingPrompt ?? null,
      elevenlabsPrompt: body.elevenlabsPrompt ?? null,
      imagePrompt: body.imagePrompt ?? null,
      typeId: body.typeId ?? null,
    })
    .returning();

  const tagNames: string[] = Array.isArray(body.tagNames) ? body.tagNames : [];
  if (tagNames.length) await setCharacterTags(character.id, tagNames);

  const [type, tags] = await Promise.all([
    resolveType(character.typeId),
    getCharacterTags(character.id),
  ]);

  res.status(201).json(serializeCharacter(character, type, tags));
});

/* ── Detail ──────────────────────────────────────────────────────── */

router.get("/characters/:id", async (req, res) => {
  const params = GetCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }

  const [character] = await db
    .select()
    .from(charactersTable)
    .where(eq(charactersTable.id, params.data.id));
  if (!character) { res.status(404).json({ error: "Not found" }); return; }

  const [images, prompts, type, tags] = await Promise.all([
    db.select().from(characterImagesTable).where(eq(characterImagesTable.characterId, character.id)),
    db.select().from(promptsTable).where(eq(promptsTable.characterId, character.id)),
    resolveType(character.typeId),
    getCharacterTags(character.id),
  ]);

  res.json({
    ...serializeCharacter(character, type, tags),
    images: images.map(serializeImage),
    prompts: prompts.map(serializePrompt),
  });
});

/* ── Update ──────────────────────────────────────────────────────── */

router.patch("/characters/:id", async (req, res) => {
  const params = UpdateCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = UpdateCharacterBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }

  try {
    const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
    if (!existing) { res.status(404).json({ error: "Not found" }); return; }

    // `tagNames` is part of the request body but is NOT a column on the
    // characters table (tags live in a join table, written via setCharacterTags
    // below). Exclude it so it never reaches the UPDATE ... SET clause.
    const { tagNames, ...characterFields } = body.data;
    const updateData: Record<string, unknown> = { ...characterFields, updatedAt: new Date() };
    if (body.data.typeId !== undefined) updateData.typeId = body.data.typeId ?? null;
    // The Founder Character can be renamed like any other, but its founder
    // status stays locked so it remains the single protected example character.
    if (existing.isFounder) {
      updateData.isFounder = true;
    }

    // Guard the type_id foreign key. A stale or removed type id coming from the
    // client (e.g. a cached dropdown option) would otherwise make the UPDATE
    // throw a foreign-key violation that surfaces to the user as a 500.
    if (typeof updateData.typeId === "number" && !(await resolveType(updateData.typeId))) {
      res.status(400).json({
        error: "The selected character type no longer exists. Please refresh and choose a valid type.",
      });
      return;
    }

    const [updated] = await db
      .update(charactersTable)
      .set(updateData)
      .where(eq(charactersTable.id, params.data.id))
      .returning();

    if (Array.isArray(tagNames)) {
      await setCharacterTags(updated.id, tagNames);
    }

    const [type, tags] = await Promise.all([
      resolveType(updated.typeId),
      getCharacterTags(updated.id),
    ]);

    res.json(serializeCharacter(updated, type, tags));
  } catch (err) {
    console.error(`Failed to update character ${params.data.id}:`, err);
    res.status(500).json({ error: "Failed to update character. Please try again." });
  }
});

/* ── Delete ──────────────────────────────────────────────────────── */

router.delete("/characters/:id", async (req, res) => {
  const params = DeleteCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  if (existing.isFounder) {
    res.status(403).json({ error: "The Founder Character is protected and cannot be deleted." });
    return;
  }
  await db.delete(charactersTable).where(eq(charactersTable.id, params.data.id));
  res.status(204).send();
});

/* ── Duplicate ───────────────────────────────────────────────────── */

router.post("/characters/:id/duplicate", async (req, res) => {
  const params = DuplicateCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const { id, createdAt, updatedAt, ...rest } = existing;
  const [duplicate] = await db
    .insert(charactersTable)
    .values({ ...rest, name: `${rest.name} (Copy)`, isFounder: false, isFavorite: false, usageCount: 0, lastUsedAt: null })
    .returning();

  const originalTags = await getCharacterTags(existing.id);
  if (originalTags.length) {
    await setCharacterTags(duplicate.id, originalTags.map((t) => t.name));
  }
  const [type, tags] = await Promise.all([
    resolveType(duplicate.typeId),
    getCharacterTags(duplicate.id),
  ]);
  res.status(201).json(serializeCharacter(duplicate, type, tags));
});

/* ── Record use (frequency tracking) ─────────────────────────────── */

router.post("/characters/:id/use", async (req, res) => {
  const params = RecordCharacterUseParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  // Atomic increment (usage_count = usage_count + 1) so concurrent /use calls
  // can't lose updates via read-then-write. Usage tracking is intentionally
  // decoupled from updatedAt so it never looks like the character was edited.
  await db
    .update(charactersTable)
    .set({ usageCount: sql`${charactersTable.usageCount} + 1`, lastUsedAt: new Date() })
    .where(eq(charactersTable.id, params.data.id));
  res.status(204).send();
});

/* ── Favorite (pin) toggle ───────────────────────────────────────── */

router.patch("/characters/:id/favorite", async (req, res) => {
  const params = ToggleFavoriteCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [existing] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  // Deliberately do NOT bump updatedAt: pinning shouldn't reorder a character
  // within its (un)favorited tier once it is unpinned.
  const [updated] = await db
    .update(charactersTable)
    .set({ isFavorite: !existing.isFavorite })
    .where(eq(charactersTable.id, params.data.id))
    .returning();
  const [type, tags] = await Promise.all([
    resolveType(updated.typeId),
    getCharacterTags(updated.id),
  ]);
  res.json(serializeCharacter(updated, type, tags));
});

/* ── Image role update ───────────────────────────────────────────── */

router.patch("/characters/:id/images/:imageId", async (req, res) => {
  const characterId = Number(req.params.id);
  const imageId = Number(req.params.imageId);
  if (!characterId || !imageId) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = req.body as { role?: string; label?: string };
  const [existing] = await db
    .select()
    .from(characterImagesTable)
    .where(and(eq(characterImagesTable.id, imageId), eq(characterImagesTable.characterId, characterId)));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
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

/* ── Master prompt ───────────────────────────────────────────────── */

router.get("/characters/:id/master-prompt", async (req, res) => {
  const params = GetMasterPromptParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [character] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!character) { res.status(404).json({ error: "Not found" }); return; }
  const [type, tags] = await Promise.all([
    resolveType(character.typeId),
    getCharacterTags(character.id),
  ]);
  res.json({ prompt: buildMasterPrompt(character, type, tags) });
});

export default router;
