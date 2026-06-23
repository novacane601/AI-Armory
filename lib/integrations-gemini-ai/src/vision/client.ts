import { ai } from "../client";

export interface ImageInput {
  b64_json: string;
  mimeType: string;
}

const APPEARANCE_PROMPT = `You are an objective visual describer building a character reference database.

Look ONLY at the attached image and describe the most prominent person's observable physical appearance. Write a single concise paragraph (or short comma-separated phrases) covering ONLY traits that are directly visible:
- apparent age range (e.g. "appears to be in their late 30s to mid 40s")
- skin tone
- facial structure / face shape
- hair style and hair color
- eye appearance (color only if clearly discernible)
- facial hair, if any
- body build / physique (e.g. slim, average, broad, muscular — only if visible)
- clothing style and colors
- distinctive visible features (glasses, jewelry, tattoos, scars, headwear, etc.)

Strict rules:
- Describe only observable, factual traits.
- Do NOT use subjective, flattering, or emotional language. Avoid words like beautiful, handsome, attractive, stunning, elegant, kind-looking, or confident-looking.
- Do NOT speculate about personality, mood, profession, identity, ethnicity-as-label, or background story.
- If a trait is not clearly visible, omit it rather than guessing.
- Do not describe the background or setting unless it is clothing or an accessory worn by the person.
- Return only the description text, with no preamble, headings, bullet characters, or quotation marks.`;

/**
 * Analyze an image and return an objective, observable-only physical appearance
 * description suitable for populating a character's "Physical Appearance" field.
 *
 * Uses gemini-2.5-flash (text + vision). The prompt constrains the model to
 * factual, non-subjective traits only.
 */
export async function describeImageAppearance(image: ImageInput): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { data: image.b64_json, mimeType: image.mimeType } },
          { text: APPEARANCE_PROMPT },
        ],
      },
    ],
    config: { maxOutputTokens: 8192 },
  });

  const text =
    response.text ??
    response.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("") ??
    "";

  return text.trim();
}
