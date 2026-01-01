// `db` is imported conditionally below when a real Postgres DATABASE_URL is provided.
let db: any = undefined;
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

// In-memory fallback storage for development when DATABASE_URL is not set
class InMemoryStorage implements IStorage {
  private _users: any[] = [];
  private _tickets: any[] = [];
  private _events: any[] = [];
  private _tasks: any[] = [];
  private idCounters = { users: 1, tickets: 1, events: 1, tasks: 1 };

  // Users
  async getUsers(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const data = this._users.slice(offset, offset + limit);
    return { data, total: this._users.length };
  }

  async getUser(id: number) {
    return this._users.find((u) => u.id === id);
  }

  async createUser(user: any) {
    const newUser = { id: this.idCounters.users++, ...user };
    this._users.unshift(newUser);
    return newUser;
  }

  async updateUser(id: number, updates: any) {
    const idx = this._users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error("User not found");
    this._users[idx] = { ...this._users[idx], ...updates };
    return this._users[idx];
  }

  async deleteUser(id: number) {
    this._users = this._users.filter((u) => u.id !== id);
  }

  // Tickets
  async getTickets() {
    return this._tickets.slice().sort((a, b) => +new Date(b.showtime) - +new Date(a.showtime));
  }

  async createTicket(ticket: any) {
    const newTicket = { id: this.idCounters.tickets++, ...ticket };
    this._tickets.push(newTicket);
    return newTicket;
  }

  async updateTicket(id: number, updates: any) {
    const idx = this._tickets.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("Ticket not found");
    this._tickets[idx] = { ...this._tickets[idx], ...updates };
    return this._tickets[idx];
  }

  async deleteTicket(id: number) {
    this._tickets = this._tickets.filter((t) => t.id !== id);
  }

  // Events
  async getEvents() {
    return this._events;
  }

  async createEvent(event: any) {
    const newEvent = { id: this.idCounters.events++, ...event };
    this._events.push(newEvent);
    return newEvent;
  }

  async updateEvent(id: number, updates: any) {
    const idx = this._events.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error("Event not found");
    this._events[idx] = { ...this._events[idx], ...updates };
    return this._events[idx];
  }

  async deleteEvent(id: number) {
    this._events = this._events.filter((e) => e.id !== id);
  }

  // Tasks
  async getTasks() {
    return this._tasks.sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async createTask(task: any) {
    const newTask = { id: this.idCounters.tasks++, ...task };
    this._tasks.push(newTask);
    return newTask;
  }

  async updateTask(id: number, updates: any) {
    const idx = this._tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("Task not found");
    this._tasks[idx] = { ...this._tasks[idx], ...updates };
    return this._tasks[idx];
  }

  async deleteTask(id: number) {
    this._tasks = this._tasks.filter((t) => t.id !== id);
  }

  // Stats
  async getRevenueStats() {
    return [];
  }

  async getDashboardStats() {
    return {
      totalUsers: this._users.length,
      totalRevenue: this._tickets.reduce((sum, t) => sum + Number(t.price || 0), 0),
      activeTickets: this._tickets.length,
    };
  }
}

// Export storage implementation depending on DATABASE_URL presence
let storageImpl: IStorage;
if (process.env.DATABASE_URL) {
  // dynamically require db so that projects without DATABASE_URL don't crash on import
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  db = require("./db").db;
  storageImpl = new DatabaseStorage();
} else {
  storageImpl = new InMemoryStorage();
}

export const storage = storageImpl;
