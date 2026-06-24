import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";

/* ── Reentry Resources ──────────────────────────────────────────── */
export const xcanResourcesTable = pgTable("xcan_resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  address: text("address"),
  phone: text("phone"),
  website: text("website"),
  hours: text("hours"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ── Jobs ───────────────────────────────────────────────────────── */
export const xcanJobsTable = pgTable("xcan_jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  payRange: text("pay_range"),
  applyUrl: text("apply_url"),
  secondChanceFriendly: boolean("second_chance_friendly").notNull().default(false),
  saved: boolean("saved").notNull().default(false),
  postedAt: timestamp("posted_at").notNull().defaultNow(),
});

/* ── Reentry Checklist ──────────────────────────────────────────── */
export const xcanChecklistTable = pgTable("xcan_checklist", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull().default("General"),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ── Goals ──────────────────────────────────────────────────────── */
export const xcanGoalsTable = pgTable("xcan_goals", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category"),
  targetDate: text("target_date"),
  progress: integer("progress").notNull().default(0),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ── Secure Vault Documents ─────────────────────────────────────── */
export const xcanVaultTable = pgTable("xcan_vault", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  objectPath: text("object_path").notNull(),
  contentType: text("content_type"),
  size: integer("size"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ── Coach Ant Messages ─────────────────────────────────────────── */
export const xcanCoachMessagesTable = pgTable("xcan_coach_messages", {
  id: serial("id").primaryKey(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
