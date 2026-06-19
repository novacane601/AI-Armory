import { pgTable, text, serial, timestamp, integer, pgEnum, unique } from "drizzle-orm/pg-core";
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

export const eventTypeEnum = pgEnum("event_type", [
  "album",
  "song",
  "video",
  "story",
  "milestone",
  "other",
]);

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
  status: characterStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const imageRoleEnum = pgEnum("image_role", ["official", "variation", "reference"]);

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

export const timelineEventsTable = pgTable("timeline_events", {
  id: serial("id").primaryKey(),
  characterId: integer("character_id").notNull().references(() => charactersTable.id, { onDelete: "cascade" }),
  type: eventTypeEnum("type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  eventDate: text("event_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const relationshipsTable = pgTable("relationships", {
  id: serial("id").primaryKey(),
  characterId: integer("character_id").notNull().references(() => charactersTable.id, { onDelete: "cascade" }),
  relatedCharacterId: integer("related_character_id"),
  relatedCharacterName: text("related_character_name").notNull(),
  relationshipType: text("relationship_type").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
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

export const projectCategoryEnum = pgEnum("project_category", ["music", "podcast", "youtube", "story", "other"]);
export const projectStatusEnum = pgEnum("project_status", ["project_active", "project_archived"]);

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: projectCategoryEnum("category").notNull().default("other"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const characterProjectsTable = pgTable("character_projects", {
  id: serial("id").primaryKey(),
  characterId: integer("character_id").notNull().references(() => charactersTable.id, { onDelete: "cascade" }),
  projectId: integer("project_id").notNull().references(() => projectsTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [unique().on(t.characterId, t.projectId)]);

export const insertProjectSchema = createInsertSchema(projectsTable).omit({ id: true, createdAt: true, updatedAt: true });

export type Project = typeof projectsTable.$inferSelect;
export type InsertProject = typeof projectsTable.$inferInsert;
export type CharacterProject = typeof characterProjectsTable.$inferSelect;

export const insertCharacterSchema = createInsertSchema(charactersTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCharacterImageSchema = createInsertSchema(characterImagesTable).omit({ id: true, createdAt: true });
export const insertPromptSchema = createInsertSchema(promptsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTimelineEventSchema = createInsertSchema(timelineEventsTable).omit({ id: true, createdAt: true });
export const insertRelationshipSchema = createInsertSchema(relationshipsTable).omit({ id: true, createdAt: true });

export type Character = typeof charactersTable.$inferSelect;
export type InsertCharacter = z.infer<typeof insertCharacterSchema>;
export type CharacterImage = typeof characterImagesTable.$inferSelect;
export type InsertCharacterImage = z.infer<typeof insertCharacterImageSchema>;
export type Prompt = typeof promptsTable.$inferSelect;
export type InsertPrompt = z.infer<typeof insertPromptSchema>;
export type TimelineEvent = typeof timelineEventsTable.$inferSelect;
export type InsertTimelineEvent = z.infer<typeof insertTimelineEventSchema>;
export type Relationship = typeof relationshipsTable.$inferSelect;
export type InsertRelationship = z.infer<typeof insertRelationshipSchema>;
