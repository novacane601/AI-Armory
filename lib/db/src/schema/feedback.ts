import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

/* ── Feedback ───────────────────────────────────────────────────────
   User-submitted feedback. Every field is optional; the backend requires
   at least one to be non-empty. */
export const feedbackTable = pgTable("feedback", {
  id: serial("id").primaryKey(),
  liked: text("liked"),
  confused: text("confused"),
  bugs: text("bugs"),
  features: text("features"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
