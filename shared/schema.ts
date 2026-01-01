import { pgTable, text, serial, integer, boolean, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").default("user").notNull(), // admin, user
  status: text("status").default("active").notNull(), // active, inactive
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  movieTitle: text("movie_title").notNull(),
  seat: text("seat").notNull(),
  price: numeric("price").notNull(),
  status: text("status").default("booked").notNull(), // booked, cancelled, attended
  showtime: timestamp("showtime").notNull(),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  start: timestamp("start").notNull(),
  end: timestamp("end").notNull(),
  allDay: boolean("all_day").default(false),
  description: text("description"),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  status: text("status").default("todo").notNull(), // todo, in-progress, done
  priority: text("priority").default("medium").notNull(), // low, medium, high
  order: integer("order").default(0),
});

export const revenue = pgTable("revenue", {
  id: serial("id").primaryKey(),
  month: text("month").notNull(), // Jan, Feb, etc.
  amount: integer("amount").notNull(),
  year: integer("year").notNull(),
});

// === SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, joinedAt: true });
export const insertTicketSchema = createInsertSchema(tickets).omit({ id: true });
export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true });
export const insertRevenueSchema = createInsertSchema(revenue).omit({ id: true });

// === TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type Revenue = typeof revenue.$inferSelect;

// Request Types
export type UpdateUserRequest = Partial<InsertUser>;
export type UpdateTicketRequest = Partial<InsertTicket>;
export type UpdateEventRequest = Partial<InsertEvent>;
export type UpdateTaskRequest = Partial<InsertTask> & { order?: number };

// DTOs for charts
export type RevenueChartData = {
  name: string; // month
  revenue: number;
}[];
