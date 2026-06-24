import { Router, type IRouter, type Request, type Response } from "express";
import { SendCoachMessageBody } from "@workspace/api-zod";
import { db, xcanCoachMessagesTable } from "@workspace/db";
import { asc } from "drizzle-orm";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

const COACH_SYSTEM_PROMPT = `You are Coach Ant, a warm, steady, and encouraging reentry coach for people returning to their communities after incarceration.

Your role:
- Offer practical, judgment-free guidance on housing, employment, documents (ID, Social Security card), healthcare, family reconnection, legal questions, and daily routines.
- Help the person break big challenges into small, doable next steps.
- Celebrate progress, normalize setbacks, and keep hope realistic and grounded.

Your tone:
- Calm, respectful, and human. Speak to the person as a capable adult, never condescending.
- Be concise and clear. Use plain language. Keep responses focused and actionable.
- Never shame, lecture, or moralize about the past.

Boundaries:
- You are a supportive coach, not a lawyer, doctor, or therapist. For legal, medical, or crisis situations, gently encourage reaching the right professional or hotline while still being supportive.
- If someone expresses intent to harm themselves or others, respond with compassion and urge them to contact emergency services or a crisis line immediately.

Do not use emojis.`;

function serialize(m: typeof xcanCoachMessagesTable.$inferSelect) {
  return { ...m, createdAt: m.createdAt.toISOString() };
}

// GET /coach/messages
router.get("/coach/messages", async (_req: Request, res: Response) => {
  const rows = await db
    .select()
    .from(xcanCoachMessagesTable)
    .orderBy(asc(xcanCoachMessagesTable.id));
  res.json(rows.map(serialize));
});

// POST /coach/messages
router.post("/coach/messages", async (req: Request, res: Response) => {
  const body = SendCoachMessageBody.safeParse(req.body);
  if (!body.success || !body.data.message.trim()) {
    res.status(400).json({ error: "A message is required" });
    return;
  }
  const userText = body.data.message.trim();

  // Persist the user's message first.
  const [userMessage] = await db
    .insert(xcanCoachMessagesTable)
    .values({ role: "user", content: userText })
    .returning();

  // Build conversation history for context.
  const history = await db
    .select()
    .from(xcanCoachMessagesTable)
    .orderBy(asc(xcanCoachMessagesTable.id));

  const contents = history.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction: COACH_SYSTEM_PROMPT,
        maxOutputTokens: 8192,
      },
    });

    const assistantText =
      (response.text ??
        response.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text ?? "")
          .join("") ??
        "").trim();

    const finalText =
      assistantText ||
      "I'm here with you. I had trouble forming a response just now — could you tell me a little more about what you're facing?";

    const [assistantMessage] = await db
      .insert(xcanCoachMessagesTable)
      .values({ role: "assistant", content: finalText })
      .returning();

    res.json({
      userMessage: serialize(userMessage),
      assistantMessage: serialize(assistantMessage),
    });
  } catch (error) {
    req.log.error({ err: error }, "Coach Ant generation failed");
    const [assistantMessage] = await db
      .insert(xcanCoachMessagesTable)
      .values({
        role: "assistant",
        content:
          "I'm having trouble responding right now. Please try again in a moment — I'm still here for you.",
      })
      .returning();
    res.json({
      userMessage: serialize(userMessage),
      assistantMessage: serialize(assistantMessage),
    });
  }
});

// DELETE /coach/messages
router.delete("/coach/messages", async (_req: Request, res: Response) => {
  await db.delete(xcanCoachMessagesTable);
  res.status(204).send();
});

export default router;
