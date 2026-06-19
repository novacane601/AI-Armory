import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import {
  projectsTable,
  characterProjectsTable,
  charactersTable,
} from "@workspace/db";
import { eq, inArray } from "drizzle-orm";

const router: IRouter = Router();

function serializeProject(p: typeof projectsTable.$inferSelect) {
  return {
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

function serializeCharacter(c: typeof charactersTable.$inferSelect) {
  return {
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

// GET /projects
router.get("/projects", async (_req: Request, res: Response) => {
  const projects = await db.select().from(projectsTable).orderBy(projectsTable.updatedAt);
  // Get character counts per project
  const assignments = await db.select().from(characterProjectsTable);
  const countMap: Record<number, number> = {};
  for (const a of assignments) {
    countMap[a.projectId] = (countMap[a.projectId] ?? 0) + 1;
  }
  res.json(
    projects
      .slice()
      .reverse()
      .map((p) => ({ ...serializeProject(p), characterCount: countMap[p.id] ?? 0 }))
  );
});

// POST /projects
router.post("/projects", async (req: Request, res: Response) => {
  const { name, description, category, status } = req.body;
  if (!name || typeof name !== "string") {
    res.status(400).json({ error: "name is required" });
    return;
  }
  const [project] = await db
    .insert(projectsTable)
    .values({
      name,
      description: description ?? null,
      category: category ?? "other",
      status: status ?? "active",
    })
    .returning();
  res.status(201).json(serializeProject(project));
});

// GET /projects/:id
router.get("/projects/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) { res.status(404).json({ error: "Not found" }); return; }

  // Fetch characters in this project
  const assignments = await db
    .select()
    .from(characterProjectsTable)
    .where(eq(characterProjectsTable.projectId, id));

  let characters: ReturnType<typeof serializeCharacter>[] = [];
  if (assignments.length > 0) {
    const charIds = assignments.map((a) => a.characterId);
    const chars = await db
      .select()
      .from(charactersTable)
      .where(inArray(charactersTable.id, charIds));
    characters = chars.map(serializeCharacter);
  }

  res.json({ ...serializeProject(project), characters });
});

// PATCH /projects/:id
router.patch("/projects/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const [existing] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }

  const { name, description, category, status } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (category !== undefined) updates.category = category;
  if (status !== undefined) updates.status = status;

  const [updated] = await db
    .update(projectsTable)
    .set(updates)
    .where(eq(projectsTable.id, id))
    .returning();
  res.json(serializeProject(updated));
});

// DELETE /projects/:id
router.delete("/projects/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const [existing] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  await db.delete(projectsTable).where(eq(projectsTable.id, id));
  res.status(204).send();
});

// POST /projects/:id/characters  — assign a character
router.post("/projects/:id/characters", async (req: Request, res: Response) => {
  const projectId = Number(req.params.id);
  const characterId = Number(req.body.characterId);
  if (!projectId || !characterId) {
    res.status(400).json({ error: "projectId and characterId are required" });
    return;
  }
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, projectId));
  if (!project) { res.status(404).json({ error: "Project not found" }); return; }
  const [character] = await db.select().from(charactersTable).where(eq(charactersTable.id, characterId));
  if (!character) { res.status(404).json({ error: "Character not found" }); return; }

  // Upsert — ignore duplicate
  await db
    .insert(characterProjectsTable)
    .values({ projectId, characterId })
    .onConflictDoNothing();
  res.status(201).json({ projectId, characterId });
});

// DELETE /projects/:id/characters/:characterId  — remove assignment
router.delete("/projects/:id/characters/:characterId", async (req: Request, res: Response) => {
  const projectId = Number(req.params.id);
  const characterId = Number(req.params.characterId);
  if (!projectId || !characterId) {
    res.status(400).json({ error: "Invalid ids" });
    return;
  }
  // Find the specific row by both FK columns and delete by PK
  const rows = await db
    .select()
    .from(characterProjectsTable)
    .where(eq(characterProjectsTable.projectId, projectId));
  const target = rows.find((r) => r.characterId === characterId);
  if (target) {
    await db
      .delete(characterProjectsTable)
      .where(eq(characterProjectsTable.id, target.id));
  }
  res.status(204).send();
});

// GET /characters/:id/projects  — list projects for a character
router.get("/characters/:id/projects", async (req: Request, res: Response) => {
  const characterId = Number(req.params.id);
  if (!characterId) { res.status(400).json({ error: "Invalid id" }); return; }
  const assignments = await db
    .select()
    .from(characterProjectsTable)
    .where(eq(characterProjectsTable.characterId, characterId));
  if (assignments.length === 0) { res.json([]); return; }
  const projectIds = assignments.map((a) => a.projectId);
  const projects = await db
    .select()
    .from(projectsTable)
    .where(inArray(projectsTable.id, projectIds));
  res.json(projects.map(serializeProject));
});

export default router;
