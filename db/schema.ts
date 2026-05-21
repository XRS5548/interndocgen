// db/schema.ts
import { pgTable, serial, varchar, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Templates table
export const templates = pgTable("templates", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  description: text("description"),
  htmlContent: text("html_content").notNull(),
  type: varchar("type", { length: 50 }).notNull().default("offerletter"), // offerletter, certificate
  isActive: integer("is_active").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdBy: varchar("created_by", { length: 255 }),
});

// Generated PDFs Details table
export const generatedPdfs = pgTable("generated_pdfs", {
  id: serial("id").primaryKey(),
  batchId: varchar("batch_id", { length: 100 }).notNull(), // Unique batch identifier
  templateId: integer("template_id").references(() => templates.id, { onDelete: "set null" }),
  templateName: varchar("template_name", { length: 255 }),
  documentType: varchar("document_type", { length: 50 }).notNull(), // offerletter, certificate
  totalStudents: integer("total_students").notNull(),
  successfulGenerations: integer("successful_generations").notNull(),
  failedGenerations: integer("failed_generations").default(0),
  
  // Store generated files info as JSON
  generatedFiles: jsonb("generated_files").$type<GeneratedFile[]>(),
  failedItems: jsonb("failed_items").$type<FailedItem[]>(),
  
  // Status tracking
  status: varchar("status", { length: 50 }).notNull().default("processing"), // processing, completed, failed, partial
  
  // File paths
  zipFilePath: varchar("zip_file_path", { length: 500 }),
  zipFileName: varchar("zip_file_name", { length: 255 }),
  
  // Metadata
  generatedBy: varchar("generated_by", { length: 255 }),
  clientIp: varchar("client_ip", { length: 50 }),
  userAgent: text("user_agent"),
  
  // Timestamps
  startedAt: timestamp("started_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Generated File interface
export interface GeneratedFile {
  name: string;
  offerId: string;
  file: string;
  size?: number;
  generatedAt?: string;
}

// Failed Item interface
export interface FailedItem {
  offerId: string;
  name: string;
  error: string;
  timestamp?: string;
}

// Batch summary interface
export interface BatchSummary {
  totalFiles: number;
  totalSize: number;
  averageSize: number;
  generationTime: number; // in milliseconds
}

// Relations
export const templatesRelations = relations(templates, ({ many }) => ({
  generatedPdfs: many(generatedPdfs),
}));

export const generatedPdfsRelations = relations(generatedPdfs, ({ one }) => ({
  template: one(templates, {
    fields: [generatedPdfs.templateId],
    references: [templates.id],
  }),
}));

// Types
export type Template = typeof templates.$inferSelect;
export type NewTemplate = typeof templates.$inferInsert;
export type GeneratedPdf = typeof generatedPdfs.$inferSelect;
export type NewGeneratedPdf = typeof generatedPdfs.$inferInsert;