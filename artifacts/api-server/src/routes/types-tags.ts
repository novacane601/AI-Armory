import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  characterTypesTable,
  tagsTable,
  characterTagsTable,
} from "@workspace/db";
import { eq, inArray } from "drizzle-orm";

const router: IRouter = Router();

const DEFAULT_TYPES = [
  "Protagonist", "Antagonist", "Supporting Character", "Villain",
  "Hero", "Anti-Hero", "Mentor", "Sidekick", "Love Interest",
  "Comic Relief", "Narrator", "Mascot", "Host", "Brand Ambassador", "NPC",
  "Music Artist", "Actor", "Podcast Character", "Original Character", "Custom",
];

let defaultsSeeded = false;

async function ensureDefaultTypes() {
  if (defaultsSeeded) return;
  // Idempotently insert any missing default types. Using onConflictDoNothing
  // (name is unique) means new defaults added to DEFAULT_TYPES over time get
  // seeded even when some defaults already exist, without duplicating rows.
  await db
    .insert(characterTypesTable)
    .values(DEFAULT_TYPES.map((name) => ({ name, isDefault: true })))
    .onConflictDoNothing();
  defaultsSeeded = true;
}

function serializeType(t: typeof characterTypesTable.$inferSelect) {
  return { ...t, createdAt: t.createdAt.toISOString() };
}

function serializeTag(t: typeof tagsTable.$inferSelect) {
  return { ...t, createdAt: t.createdAt.toISOString() };
}

/* ── Character Types ─────────────────────────────────────────────── */

router.get("/character-types", async (_req, res) => {
  await ensureDefaultTypes();
  const types = await db
    .select()
    .from(characterTypesTable)
    .orderBy(characterTypesTable.name);
  res.json(types.map(serializeType));
});

router.post("/character-types", async (req, res) => {
  const name = (req.body?.name ?? "").trim();
  if (!name) {
    res.status(400).json({ error: "name is required" });
    return;
  }
  const [existing] = await db
    .select()
    .from(characterTypesTable)
    .where(eq(characterTypesTable.name, name));
  if (existing) {
    res.status(409).json({ error: "A type with that name already exists" });
    return;
  }
  const [created] = await db
    .insert(characterTypesTable)
    .values({ name, isDefault: false })
    .returning();
  res.status(201).json(serializeType(created));
});

router.patch("/character-types/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const [type] = await db.select().from(characterTypesTable).where(eq(characterTypesTable.id, id));
  if (!type) { res.status(404).json({ error: "Not found" }); return; }
  if (type.isDefault) { res.status(403).json({ error: "Cannot edit default types" }); return; }
  const name = (req.body?.name ?? "").trim();
  if (!name) { res.status(400).json({ error: "name is required" }); return; }
  const [updated] = await db
    .update(characterTypesTable)
    .set({ name })
    .where(eq(characterTypesTable.id, id))
    .returning();
  res.json(serializeType(updated));
});

router.delete("/character-types/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const [type] = await db.select().from(characterTypesTable).where(eq(characterTypesTable.id, id));
  if (!type) { res.status(404).json({ error: "Not found" }); return; }
  if (type.isDefault) { res.status(403).json({ error: "Cannot delete default types" }); return; }
  await db.delete(characterTypesTable).where(eq(characterTypesTable.id, id));
  res.status(204).send();
});

/* ── Tags ────────────────────────────────────────────────────────── */

router.get("/tags", async (_req, res) => {
  const tags = await db
    .select()
    .from(tagsTable)
    .orderBy(tagsTable.name);
  res.json(tags.map(serializeTag));
});

router.post("/tags", async (req, res) => {
  const name = (req.body?.name ?? "").trim();
  if (!name) { res.status(400).json({ error: "name is required" }); return; }
  const [existing] = await db.select().from(tagsTable).where(eq(tagsTable.name, name));
  if (existing) {
    res.json(serializeTag(existing));
    return;
  }
  const [created] = await db.insert(tagsTable).values({ name }).returning();
  res.status(201).json(serializeTag(created));
});

router.delete("/tags/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(tagsTable).where(eq(tagsTable.id, id));
  res.status(204).send();
});

/* ── Character ↔ Tag junction ────────────────────────────────────── */

export async function setCharacterTags(characterId: number, tagNames: string[]) {
  const names = [...new Set(tagNames.map((n) => n.trim()).filter(Boolean))];

  const tagIds: number[] = [];
  for (const name of names) {
    let [tag] = await db.select().from(tagsTable).where(eq(tagsTable.name, name));
    if (!tag) {
      [tag] = await db.insert(tagsTable).values({ name }).returning();
    }
    tagIds.push(tag.id);
  }

  await db.delete(characterTagsTable).where(eq(characterTagsTable.characterId, characterId));
  if (tagIds.length) {
    await db.insert(characterTagsTable).values(tagIds.map((tagId) => ({ characterId, tagId })));
  }
}

export async function getCharacterTags(characterId: number) {
  const rows = await db
    .select({ tag: tagsTable })
    .from(characterTagsTable)
    .innerJoin(tagsTable, eq(characterTagsTable.tagId, tagsTable.id))
    .where(eq(characterTagsTable.characterId, characterId));
  return rows.map((r) => ({ ...r.tag, createdAt: r.tag.createdAt.toISOString() }));
}

export async function getCharacterTagsBatch(characterIds: number[]) {
  if (!characterIds.length) return new Map<number, { id: number; name: string }[]>();
  const rows = await db
    .select({ characterId: characterTagsTable.characterId, tag: tagsTable })
    .from(characterTagsTable)
    .innerJoin(tagsTable, eq(characterTagsTable.tagId, tagsTable.id))
    .where(inArray(characterTagsTable.characterId, characterIds));
  const map = new Map<number, { id: number; name: string }[]>();
  for (const row of rows) {
    const arr = map.get(row.characterId) ?? [];
    arr.push({ id: row.tag.id, name: row.tag.name });
    map.set(row.characterId, arr);
  }
  return map;
}

export default router;
