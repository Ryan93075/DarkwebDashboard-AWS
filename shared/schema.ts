import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const darkwebDocuments = pgTable("darkweb_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  onionurl: text("onionurl").notNull(),
  label: text("label").notNull(), // Threat | Benign | Medium | Unknown
  risk_score: integer("risk_score").notNull(), // 0-100
  urgency: text("urgency").notNull(), // low | medium | high
  credentials: jsonb("credentials").notNull().$type<string[]>(), // array of strings
  action_suggestion: text("action_suggestion").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertDarkwebDocumentSchema = createInsertSchema(darkwebDocuments).omit({
  id: true,
  timestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertDarkwebDocument = z.infer<typeof insertDarkwebDocumentSchema>;
export type DarkwebDocument = typeof darkwebDocuments.$inferSelect;

// API Response Types
export type SummaryResponse = {
  total_threats: number;
  critical_threats: number;
  last_updated: string;
};

export type ThreatsResponse = {
  threats: DarkwebDocument[];
  total: number;
};

export type TopSitesResponse = {
  onionurl: string;
  max_risk: number;
  last_seen: string;
  label: string;
}[];

export type RiskRangesResponse = {
  range: string;
  count: number;
}[];

export type LabelsResponse = {
  name: string;
  value: number;
}[];

export type TimeSeriesResponse = {
  date: string;
  count: number;
  avg_risk: number;
}[];

export type CredentialsResponse = {
  onionurl: string;
  credential: string;
  risk_score: number;
  timestamp: string;
}[];
