import { pgTable, text, serial, timestamp, integer, pgEnum, unique, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const characterStatusEnum = pgEnum("character_status", ["active", "archived"]);

export const promptTypeEnum = pgEnum("prompt_type", [
  "image_generator",
  "suno_music",
  "video_kling",
  "chatgpt_conversation",
  "custom",
]);

export const imageRoleEnum = pgEnum("image_role", ["official", "variation", "reference"]);

/* ── Character Types ────────────────────────────────────────────── */
export const characterTypesTable = pgTable("character_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ── Characters ─────────────────────────────────────────────────── */
export const charactersTable = pgTable("characters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  age: text("age"),
  gender: text("gender"),
  profileImageUrl: text("profile_image_url"),
  physicalAppearance: text("physical_appearance"),
  personalityTraits: text("personality_traits"),
  backstory: text("backstory"),
  voiceInfo: text("voice_info"),
  catchphrases: text("catchphrases"),
  consistentFeatures: text("consistent_features"),
  variableElements: text("variable_elements"),
  sunoPrompt: text("suno_prompt"),
  chatgptPrompt: text("chatgpt_prompt"),
  klingPrompt: text("kling_prompt"),
  elevenlabsPrompt: text("elevenlabs_prompt"),
  imagePrompt: text("image_prompt"),
  typeId: integer("type_id").references(() => characterTypesTable.id, { onDelete: "set null" }),
  status: characterStatusEnum("status").notNull().default("active"),
  isFounder: boolean("is_founder").notNull().default(false),
  isFavorite: boolean("is_favorite").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/* ── Tags ───────────────────────────────────────────────────────── */
export const tagsTable = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const characterTagsTable = pgTable("character_tags", {
  characterId: integer("character_id").notNull().references(() => charactersTable.id, { onDelete: "cascade" }),
  tagId: integer("tag_id").notNull().references(() => tagsTable.id, { onDelete: "cascade" }),
}, (t) => [unique().on(t.characterId, t.tagId)]);

/* ── Rest of schema ─────────────────────────────────────────────── */
export const characterImagesTable = pgTable("character_images", {
  id: serial("id").primaryKey(),
  characterId: integer("character_id").notNull().references(() => charactersTable.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  label: text("label"),
  role: imageRoleEnum("role").notNull().default("reference"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const promptsTable = pgTable("prompts", {
  id: serial("id").primaryKey(),
  characterId: integer("character_id").notNull().references(() => charactersTable.id, { onDelete: "cascade" }),
  type: promptTypeEnum("type").notNull(),
  title: text("title"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const voiceProfilesTable = pgTable("voice_profiles", {
  id: serial("id").primaryKey(),
  characterId: integer("character_id").notNull().unique().references(() => charactersTable.id, { onDelete: "cascade" }),
  voiceName: text("voice_name"),
  elevenLabsVoiceId: text("eleven_labs_voice_id"),
  speakingStyle: text("speaking_style"),
  accent: text("accent"),
  sampleDialogue: text("sample_dialogue"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/* ── Zod schemas ─────────────────────────────────────────────────── */
export const insertCharacterSchema = createInsertSchema(charactersTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCharacterImageSchema = createInsertSchema(characterImagesTable).omit({ id: true, createdAt: true });
export const insertPromptSchema = createInsertSchema(promptsTable).omit({ id: true, createdAt: true, updatedAt: true });

/* ── Types ───────────────────────────────────────────────────────── */
export type Character = typeof charactersTable.$inferSelect;
export type InsertCharacter = z.infer<typeof insertCharacterSchema>;
export type CharacterImage = typeof characterImagesTable.$inferSelect;
export type InsertCharacterImage = z.infer<typeof insertCharacterImageSchema>;
export type Prompt = typeof promptsTable.$inferSelect;
export type InsertPrompt = z.infer<typeof insertPromptSchema>;
export type CharacterType = typeof characterTypesTable.$inferSelect;
export type Tag = typeof tagsTable.$inferSelect;
