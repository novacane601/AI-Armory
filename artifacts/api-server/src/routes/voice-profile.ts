import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { voiceProfilesTable, charactersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function serialize(v: typeof voiceProfilesTable.$inferSelect) {
  return {
    id: v.id,
    characterId: v.characterId,
    voiceName: v.voiceName,
    elevenLabsVoiceId: v.elevenLabsVoiceId,
    speakingStyle: v.speakingStyle,
    accent: v.accent,
    sampleDialogue: v.sampleDialogue,
    createdAt: v.createdAt.toISOString(),
    updatedAt: v.updatedAt.toISOString(),
  };
}

router.get("/characters/:id/voice-profile", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) { res.status(400).json({ error: "Invalid id" }); return; }
  const [char] = await db.select().from(charactersTable).where(eq(charactersTable.id, id));
  if (!char) { res.status(404).json({ error: "Not found" }); return; }
  const [profile] = await db.select().from(voiceProfilesTable).where(eq(voiceProfilesTable.characterId, id));
  if (!profile) { res.json(null); return; }
  res.json(serialize(profile));
});

router.put("/characters/:id/voice-profile", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) { res.status(400).json({ error: "Invalid id" }); return; }
  const { voiceName, elevenLabsVoiceId, speakingStyle, accent, sampleDialogue } = req.body ?? {};
  const [char] = await db.select().from(charactersTable).where(eq(charactersTable.id, id));
  if (!char) { res.status(404).json({ error: "Not found" }); return; }
  const [existing] = await db.select().from(voiceProfilesTable).where(eq(voiceProfilesTable.characterId, id));
  if (existing) {
    const [updated] = await db
      .update(voiceProfilesTable)
      .set({
        voiceName: voiceName ?? existing.voiceName,
        elevenLabsVoiceId: elevenLabsVoiceId ?? existing.elevenLabsVoiceId,
        speakingStyle: speakingStyle ?? existing.speakingStyle,
        accent: accent ?? existing.accent,
        sampleDialogue: sampleDialogue ?? existing.sampleDialogue,
        updatedAt: new Date(),
      })
      .where(eq(voiceProfilesTable.characterId, id))
      .returning();
    res.json(serialize(updated));
  } else {
    const [created] = await db
      .insert(voiceProfilesTable)
      .values({
        characterId: id,
        voiceName: voiceName ?? null,
        elevenLabsVoiceId: elevenLabsVoiceId ?? null,
        speakingStyle: speakingStyle ?? null,
        accent: accent ?? null,
        sampleDialogue: sampleDialogue ?? null,
      })
      .returning();
    res.status(201).json(serialize(created));
  }
});

export default router;
