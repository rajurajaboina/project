import { db } from "./db";
import {
  users, tickets, events, tasks, revenue,
  type InsertUser, type UpdateUserRequest,
  type InsertTicket, type UpdateTicketRequest,
  type InsertEvent, type UpdateEventRequest,
  type InsertTask, type UpdateTaskRequest,
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUsers(page?: number, limit?: number): Promise<{ data: typeof users.$inferSelect[], total: number }>;
  getUser(id: number): Promise<typeof users.$inferSelect | undefined>;
  createUser(user: InsertUser): Promise<typeof users.$inferSelect>;
  updateUser(id: number, updates: UpdateUserRequest): Promise<typeof users.$inferSelect>;
  deleteUser(id: number): Promise<void>;

  // Tickets
  getTickets(): Promise<typeof tickets.$inferSelect[]>;
  createTicket(ticket: InsertTicket): Promise<typeof tickets.$inferSelect>;
  updateTicket(id: number, updates: UpdateTicketRequest): Promise<typeof tickets.$inferSelect>;
  deleteTicket(id: number): Promise<void>;

  // Events
  getEvents(): Promise<typeof events.$inferSelect[]>;
  createEvent(event: InsertEvent): Promise<typeof events.$inferSelect>;
  updateEvent(id: number, updates: UpdateEventRequest): Promise<typeof events.$inferSelect>;
  deleteEvent(id: number): Promise<void>;

  // Tasks
  getTasks(): Promise<typeof tasks.$inferSelect[]>;
  createTask(task: InsertTask): Promise<typeof tasks.$inferSelect>;
  updateTask(id: number, updates: UpdateTaskRequest): Promise<typeof tasks.$inferSelect>;
  deleteTask(id: number): Promise<void>;

  // Stats
  getRevenueStats(): Promise<typeof revenue.$inferSelect[]>;
  getDashboardStats(): Promise<{ totalUsers: number, totalRevenue: number, activeTickets: number }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUsers(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const total = Number(countResult.count);
    
    const data = await db.select()
      .from(users)
      .limit(limit)
      .offset(offset)
      .orderBy(desc(users.id));
      
    return { data, total };
  }

  async getUser(id: number) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createUser(user: InsertUser) {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, updates: UpdateUserRequest) {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }

  async deleteUser(id: number) {
    await db.delete(users).where(eq(users.id, id));
  }

  // Tickets
  async getTickets() {
    return await db.select().from(tickets).orderBy(desc(tickets.showtime));
  }

  async createTicket(ticket: InsertTicket) {
    const [newTicket] = await db.insert(tickets).values(ticket).returning();
    return newTicket;
  }

  async updateTicket(id: number, updates: UpdateTicketRequest) {
    const [updated] = await db.update(tickets).set(updates).where(eq(tickets.id, id)).returning();
    return updated;
  }

  async deleteTicket(id: number) {
    await db.delete(tickets).where(eq(tickets.id, id));
  }

  // Events
  async getEvents() {
    return await db.select().from(events);
  }

  async createEvent(event: InsertEvent) {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async updateEvent(id: number, updates: UpdateEventRequest) {
    const [updated] = await db.update(events).set(updates).where(eq(events.id, id)).returning();
    return updated;
  }

  async deleteEvent(id: number) {
    await db.delete(events).where(eq(events.id, id));
  }

  // Tasks
  async getTasks() {
    return await db.select().from(tasks).orderBy(tasks.order);
  }

  async createTask(task: InsertTask) {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: number, updates: UpdateTaskRequest) {
    const [updated] = await db.update(tasks).set(updates).where(eq(tasks.id, id)).returning();
    return updated;
  }

  async deleteTask(id: number) {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Stats
  async getRevenueStats() {
    return await db.select().from(revenue);
  }

  async getDashboardStats() {
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [ticketCount] = await db.select({ count: sql<number>`count(*)` }).from(tickets);
    
    // Calculate total revenue from tickets for simplicity
    const ticketRevenue = await db.select({ total: sql<string>`sum(price)` }).from(tickets);
    
    return {
      totalUsers: Number(userCount.count),
      totalRevenue: Number(ticketRevenue[0]?.total || 0),
      activeTickets: Number(ticketCount.count),
    };
  }
}

export const storage = new DatabaseStorage();
