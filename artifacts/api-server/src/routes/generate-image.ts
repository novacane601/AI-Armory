import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { characterImagesTable, charactersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { GenerateCharacterImageParams, GenerateCharacterImageBody } from "@workspace/api-zod";
import { generateImageWithReferences } from "@workspace/integrations-gemini-ai/image";
import { ObjectStorageService } from "../lib/objectStorage";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();

function serialize(img: typeof characterImagesTable.$inferSelect) {
  return { ...img, createdAt: img.createdAt.toISOString() };
}

function buildScenePrompt(
  char: typeof charactersTable.$inferSelect,
  scene: string,
): string {
  const lines: string[] = [];
  lines.push(
    "Generate a new image of the SAME character shown in the attached reference image. " +
      "Render it in the EXACT SAME artistic style, medium, materials, and texture as the reference image " +
      "(do not change the art style or convert it to a different medium).",
  );
  lines.push(
    "CRITICAL: Match the official appearance exactly. Preserve the exact same face, identity, facial features, " +
      "bone structure, facial proportions, face width, hairstyle, skin tone, and overall body build as the reference image. " +
      "This must look like the same individual — not a similar-looking person.",
  );
  lines.push(
    "Do NOT beautify, stylize, idealize, slim, or otherwise alter the facial structure, body build, or any physical " +
      "proportions. Reproduce the person's real appearance faithfully, including any imperfections.",
  );
  if (char.consistentFeatures) {
    lines.push(`Visual DNA — keep these physical features and artistic style identical in every image: ${char.consistentFeatures}.`);
  }
  lines.push(`New scene: ${scene}`);
  if (char.variableElements) {
    lines.push(`These elements may adapt to the scene: ${char.variableElements}.`);
  }
  lines.push(
    "High quality, consistent character identity, matching the reference image's artistic style, medium, texture, and lighting.",
  );
  return lines.join("\n");
}

router.post("/characters/:id/images/generate", async (req, res) => {
  const params = GenerateCharacterImageParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const body = GenerateCharacterImageBody.safeParse(req.body);
  if (!body.success || !body.data.scene.trim()) {
    res.status(400).json({ error: "A scene description is required" });
    return;
  }

  const [char] = await db
    .select()
    .from(charactersTable)
    .where(eq(charactersTable.id, params.data.id));
  if (!char) {
    res.status(404).json({ error: "Character not found" });
    return;
  }

  const [official] = await db
    .select()
    .from(characterImagesTable)
    .where(
      and(
        eq(characterImagesTable.characterId, params.data.id),
        eq(characterImagesTable.role, "official"),
      ),
    );
  if (!official) {
    res.status(400).json({
      error:
        "No official image set. Set an official appearance image first so generated images keep the same face.",
    });
    return;
  }

  try {
    const reference = await objectStorageService.readImageBytes(official.url);
    const prompt = buildScenePrompt(char, body.data.scene.trim());

    const { b64_json, mimeType } = await generateImageWithReferences(prompt, [
      { b64_json: reference.buffer.toString("base64"), mimeType: reference.contentType },
    ]);

    const generatedBuffer = Buffer.from(b64_json, "base64");
    const objectPath = await objectStorageService.uploadBytes(generatedBuffer, mimeType);
    const url = `/api/storage${objectPath}`;

    const [image] = await db
      .insert(characterImagesTable)
      .values({
        characterId: params.data.id,
        url,
        label: body.data.label?.trim() || body.data.scene.trim(),
        role: "variation",
      })
      .returning();

    res.status(201).json(serialize(image));
  } catch (error) {
    req.log.error({ err: error }, "Error generating character image");
    res.status(500).json({ error: "Failed to generate image. Please try again." });
  }
});

export default router;
