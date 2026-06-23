import { db } from "@workspace/db";
import { charactersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

const FOUNDER_NAME = "Maurice A. Collins";

const FOUNDER_DEFAULTS = {
  name: FOUNDER_NAME,
  age: "44",
  gender: "Male",
  physicalAppearance:
    "A 44-year-old man with a medium-brown skin tone, a clean-shaven head, and a short, neatly groomed dark beard with light grey accents. Average-to-athletic build, broad shoulders, standing around 6 feet tall. Warm brown eyes and an even, confident expression.",
  personalityTraits:
    "Driven, disciplined, and generous. A natural mentor who leads by example, speaks plainly, and believes effort compounds over time.",
  backstory:
    "Founder of AI Armory and the Grind Pays Character Vault. Maurice built this platform to help creators keep their fictional characters consistent across images, voices, and stories. He serves as the example character — explore his profile to see how appearance, voice, prompts, and timeline come together.",
  voiceInfo:
    "Calm, measured baritone with a confident, encouraging cadence. Speaks with intention, rarely rushed.",
  catchphrases: "The grind pays. Stay consistent. Build it once, use it everywhere.",
  consistentFeatures:
    "Clean-shaven head, short dark beard with grey accents, medium-brown skin tone, warm brown eyes, broad-shouldered athletic build.",
  variableElements:
    "Wardrobe (smart-casual blazers, hoodies, studio attire), lighting, and background settings.",
} as const;

export async function ensureFounderCharacter(): Promise<void> {
  try {
    const target = FOUNDER_NAME.trim().toLowerCase();
    const all = await db.select().from(charactersTable);
    const founders = all.filter((c) => c.isFounder);

    // Pick the canonical founder: prefer one already named Maurice, otherwise
    // the lowest id for deterministic behaviour.
    const canonical =
      founders.find((c) => c.name.trim().toLowerCase() === target) ??
      founders.sort((a, b) => a.id - b.id)[0];

    // No founder yet — promote an existing character matching the name, or create one.
    if (!canonical) {
      const existingByName = all.find(
        (c) => c.name.trim().toLowerCase() === target,
      );
      if (existingByName) {
        const [promoted] = await db
          .update(charactersTable)
          .set({ isFounder: true, name: FOUNDER_NAME })
          .where(eq(charactersTable.id, existingByName.id))
          .returning();
        logger.info({ id: promoted.id }, "Promoted existing character to Founder Character");
        return;
      }
      const [created] = await db
        .insert(charactersTable)
        .values({ ...FOUNDER_DEFAULTS, isFounder: true })
        .returning();
      logger.info({ id: created.id }, "Created Founder Character");
      return;
    }

    // Demote any extra founders so exactly one remains.
    const extras = founders.filter((c) => c.id !== canonical.id);
    for (const extra of extras) {
      await db
        .update(charactersTable)
        .set({ isFounder: false })
        .where(eq(charactersTable.id, extra.id));
      logger.warn({ id: extra.id }, "Demoted extra Founder Character");
    }

    // Restore the canonical name if it has drifted.
    if (canonical.name !== FOUNDER_NAME) {
      await db
        .update(charactersTable)
        .set({ name: FOUNDER_NAME })
        .where(eq(charactersTable.id, canonical.id));
      logger.info({ id: canonical.id }, "Restored Founder Character name");
    }
  } catch (err) {
    logger.error({ err }, "Failed to ensure Founder Character");
  }
}
