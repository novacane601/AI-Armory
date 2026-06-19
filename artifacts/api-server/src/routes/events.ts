import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { timelineEventsTable, charactersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListEventsParams,
  CreateEventParams,
  CreateEventBody,
  UpdateEventParams,
  UpdateEventBody,
  DeleteEventParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(e: typeof timelineEventsTable.$inferSelect) {
  return { ...e, createdAt: e.createdAt.toISOString() };
}

router.get("/characters/:id/events", async (req, res) => {
  const params = ListEventsParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const events = await db.select().from(timelineEventsTable).where(eq(timelineEventsTable.characterId, params.data.id));
  events.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  res.json(events.map(serialize));
});

router.post("/characters/:id/events", async (req, res) => {
  const params = CreateEventParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = CreateEventBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }
  const [char] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!char) { res.status(404).json({ error: "Not found" }); return; }
  const [event] = await db.insert(timelineEventsTable).values({ characterId: params.data.id, type: body.data.type, title: body.data.title, description: body.data.description ?? null, eventDate: body.data.eventDate ?? null }).returning();
  res.status(201).json(serialize(event));
});

router.patch("/characters/:id/events/:eventId", async (req, res) => {
  const params = UpdateEventParams.safeParse({ id: Number(req.params.id), eventId: Number(req.params.eventId) });
  if (!params.success) { res.status(400).json({ error: "Invalid params" }); return; }
  const body = UpdateEventBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid body" }); return; }
  const [existing] = await db.select().from(timelineEventsTable).where(and(eq(timelineEventsTable.id, params.data.eventId), eq(timelineEventsTable.characterId, params.data.id)));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [updated] = await db.update(timelineEventsTable).set(body.data).where(eq(timelineEventsTable.id, params.data.eventId)).returning();
  res.json(serialize(updated));
});

router.delete("/characters/:id/events/:eventId", async (req, res) => {
  const params = DeleteEventParams.safeParse({ id: Number(req.params.id), eventId: Number(req.params.eventId) });
  if (!params.success) { res.status(400).json({ error: "Invalid params" }); return; }
  const [existing] = await db.select().from(timelineEventsTable).where(and(eq(timelineEventsTable.id, params.data.eventId), eq(timelineEventsTable.characterId, params.data.id)));
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  await db.delete(timelineEventsTable).where(eq(timelineEventsTable.id, params.data.eventId));
  res.status(204).send();
});

export default router;
