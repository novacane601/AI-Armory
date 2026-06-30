import { Router, type IRouter } from "express";
import { db, charactersTable, characterImagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  generateVisualForgeImage,
  isVisualForgeArtStyle,
  isVisualForgeShotType,
  VisualForgeProviderNotConfiguredError,
} from "../lib/visualForge";

const router: IRouter = Router();

function serialize(img: typeof characterImagesTable.$inferSelect) {
  return { ...img, createdAt: img.createdAt.toISOString() };
}

// POST /characters/:id/visual-forge/generate — render an image from a composed prompt
router.post("/characters/:id/visual-forge/generate", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const { shotType, artStyle, prompt } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    res.status(400).json({ error: "A prompt is required" });
    return;
  }
  if (!isVisualForgeShotType(shotType)) {
    res.status(400).json({ error: "Invalid shot type" });
    return;
  }
  if (!isVisualForgeArtStyle(artStyle)) {
    res.status(400).json({ error: "Invalid art style" });
    return;
  }

  const [char] = await db.select().from(charactersTable).where(eq(charactersTable.id, id));
  if (!char) {
    res.status(404).json({ error: "Character not found" });
    return;
  }

  try {
    const generated = await generateVisualForgeImage({
      prompt: prompt.trim(),
      shotType,
      artStyle,
      character: char,
    });

    const [image] = await db
      .insert(characterImagesTable)
      .values({
        characterId: id,
        url: generated.url,
        label: `${shotType} · ${artStyle}`,
        role: "variation",
      })
      .returning();

    res.status(201).json(serialize(image));
  } catch (error) {
    if (error instanceof VisualForgeProviderNotConfiguredError) {
      res.status(503).json({ status: error.code, message: error.message });
      return;
    }
    req.log.error({ err: error }, "Visual Forge generation failed");
    res.status(500).json({ error: "Failed to generate image. Please try again." });
  }
});

export default router;
