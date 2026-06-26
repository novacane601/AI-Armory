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
    "Generate a new image of the SAME character shown in the attached official reference images. " +
      "Use ALL of the attached reference images together — they show the same character — to lock in a single, consistent identity and look. " +
      "Render it in the EXACT SAME artistic style, medium, materials, and texture as the reference images " +
      "(do not change the art style or convert it to a different medium).",
  );
  lines.push(
    "TOP PRIORITY: The official reference images take precedence over ALL text descriptions below. " +
      "Derive the facial structure, hairstyle, body proportions, clothing/wardrobe style, and artistic style PRIMARILY from the reference images. " +
      "If any text ever conflicts with what the reference images show, the reference images win. " +
      "Use the text only to set the new scene (pose, action, location, scenario), never to override the character's appearance.",
  );
  lines.push(
    "CRITICAL: Match the official appearance exactly across all reference images. Preserve the exact same face, facial identity, " +
      "facial features, bone structure, facial proportions, face width, hairstyle, skin tone, and overall body build, " +
      "as well as the same clothing/wardrobe style and overall appearance shown in the references. " +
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

  const officials = await db
    .select()
    .from(characterImagesTable)
    .where(
      and(
        eq(characterImagesTable.characterId, params.data.id),
        eq(characterImagesTable.role, "official"),
      ),
    )
    .orderBy(characterImagesTable.createdAt);
  if (officials.length === 0) {
    res.status(400).json({
      error:
        "No official reference image set. Add at least one official reference image first so generated images keep the same identity and look.",
    });
    return;
  }

  try {
    // Pass ALL official reference images to the model (cap to keep the request reasonable).
    const referenceImages = officials.slice(0, 8);
    const references = await Promise.all(
      referenceImages.map(async (ref) => {
        const bytes = await objectStorageService.readImageBytes(ref.url);
        return { b64_json: bytes.buffer.toString("base64"), mimeType: bytes.contentType };
      }),
    );
    const prompt = buildScenePrompt(char, body.data.scene.trim());

    const debug = {
      model: "gemini-2.5-flash-image",
      officialReferenceAttached: referenceImages.length > 0,
      officialReferenceCount: referenceImages.length,
      referenceImages: officials.map((ref) => ({
        id: ref.id,
        label: ref.label,
        url: ref.url,
        role: ref.role,
        // Only the first 8 officials are attached to the request (provider cap).
        attached: referenceImages.some((r) => r.id === ref.id),
      })),
      finalPrompt: prompt,
      referenceWeight:
        "Not supported by provider (Gemini 2.5 Flash Image / Nano Banana) — " +
        "there is no numeric reference weight/strength parameter. Reference images are " +
        "attached inline and their influence is enforced via the prompt (references take " +
        "priority over text).",
    };

    req.log.info(
      {
        characterId: params.data.id,
        officialReferenceAttached: debug.officialReferenceAttached,
        officialReferenceCount: debug.officialReferenceCount,
        attachedImageIds: referenceImages.map((r) => r.id),
        referenceWeight: debug.referenceWeight,
        finalPrompt: debug.finalPrompt,
      },
      "Generating character image — debug",
    );

    const { b64_json, mimeType } = await generateImageWithReferences(prompt, references);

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

    res.status(201).json({ ...serialize(image), debug });
  } catch (error) {
    req.log.error({ err: error }, "Error generating character image");
    res.status(500).json({ error: "Failed to generate image. Please try again." });
  }
});

export default router;
