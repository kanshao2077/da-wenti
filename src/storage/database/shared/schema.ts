import { pgTable, serial, timestamp, varchar, text, date, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { createSchemaFactory } from "drizzle-zod"
import { z } from "zod"

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 好奇心日记表
export const curiosityQuestions = pgTable(
  "curiosity_questions",
  {
    id: serial().notNull(),
    date: date("date").notNull(), // 记录日期
    question: text("question").notNull(), // 问题内容
    myAnswer: text("my_answer"), // 自己的回答
    referenceAnswer: text("reference_answer"), // 参考回答
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("curiosity_questions_date_idx").on(table.date),
  ]
);

// Zod schemas for validation
const { createInsertSchema } = createSchemaFactory({
  coerce: { date: true },
});

export const insertQuestionSchema = createInsertSchema(curiosityQuestions).pick({
  date: true,
  question: true,
  myAnswer: true,
  referenceAnswer: true,
});

export const updateQuestionSchema = createInsertSchema(curiosityQuestions)
  .pick({
    question: true,
    myAnswer: true,
    referenceAnswer: true,
  })
  .partial();

// TypeScript types
export type CuriosityQuestion = typeof curiosityQuestions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type UpdateQuestion = z.infer<typeof updateQuestionSchema>;
