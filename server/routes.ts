import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertUserSchema, insertTicketSchema, insertEventSchema, insertTaskSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === DASHBOARD STATS ===
  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getDashboardStats();
    res.json({ ...stats, growth: 12.5 });
  });

  app.get(api.stats.revenue.path, async (req, res) => {
    const revenue = await storage.getRevenueStats();
    res.json(revenue);
  });

  // === USERS ===
  app.get(api.users.list.path, async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const { data, total } = await storage.getUsers(page, limit);
    res.json({
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  });

  app.post(api.users.create.path, async (req, res) => {
    try {
      const input = insertUserSchema.parse(req.body);
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.users.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = insertUserSchema.partial().parse(req.body);
      const user = await storage.updateUser(id, input);
      res.json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: "User not found" });
    }
  });

  app.delete(api.users.delete.path, async (req, res) => {
    await storage.deleteUser(Number(req.params.id));
    res.status(204).end();
  });

  // === TICKETS ===
  app.get(api.tickets.list.path, async (req, res) => {
    const tickets = await storage.getTickets();
    res.json(tickets);
  });

  app.post(api.tickets.create.path, async (req, res) => {
    try {
      const input = insertTicketSchema.parse(req.body);
      const ticket = await storage.createTicket(input);
      res.status(201).json(ticket);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.tickets.update.path, async (req, res) => {
    const id = Number(req.params.id);
    const input = insertTicketSchema.partial().parse(req.body);
    const ticket = await storage.updateTicket(id, input);
    res.json(ticket);
  });

  app.delete(api.tickets.delete.path, async (req, res) => {
    await storage.deleteTicket(Number(req.params.id));
    res.status(204).end();
  });

  // === EVENTS ===
  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.post(api.events.create.path, async (req, res) => {
    const input = insertEventSchema.parse(req.body);
    const event = await storage.createEvent(input);
    res.status(201).json(event);
  });

  app.put(api.events.update.path, async (req, res) => {
    const id = Number(req.params.id);
    const input = insertEventSchema.partial().parse(req.body);
    const event = await storage.updateEvent(id, input);
    res.json(event);
  });

  app.delete(api.events.delete.path, async (req, res) => {
    await storage.deleteEvent(Number(req.params.id));
    res.status(204).end();
  });

  // === TASKS ===
  app.get(api.tasks.list.path, async (req, res) => {
    const tasks = await storage.getTasks();
    res.json(tasks);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    const input = insertTaskSchema.parse(req.body);
    const task = await storage.createTask(input);
    res.status(201).json(task);
  });

  app.put(api.tasks.update.path, async (req, res) => {
    const id = Number(req.params.id);
    const input = insertTaskSchema.partial().parse(req.body);
    const task = await storage.updateTask(id, input);
    res.json(task);
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    await storage.deleteTask(Number(req.params.id));
    res.status(204).end();
  });

  return httpServer;
}

// SEED DATA
async function seedData() {
  const users = await storage.getUsers();
  if (users.total === 0) {
    console.log("Seeding data...");
    
    // Users
    await storage.createUser({ name: "Alice Johnson", email: "alice@example.com", role: "admin", status: "active" });
    await storage.createUser({ name: "Bob Smith", email: "bob@example.com", role: "user", status: "active" });
    await storage.createUser({ name: "Charlie Brown", email: "charlie@example.com", role: "user", status: "inactive" });

    // Tickets
    await storage.createTicket({ customerName: "John Doe", movieTitle: "Inception", seat: "A12", price: "15.00", showtime: new Date("2025-01-10T18:00:00"), status: "booked" });
    await storage.createTicket({ customerName: "Jane Smith", movieTitle: "The Matrix", seat: "B05", price: "12.00", showtime: new Date("2025-01-11T20:00:00"), status: "attended" });
    
    // Events
    const now = new Date();
    await storage.createEvent({ title: "Team Meeting", start: now, end: new Date(now.getTime() + 3600000), allDay: false, description: "Weekly sync" });
    
    // Tasks
    await storage.createTask({ content: "Design new homepage", status: "todo", priority: "high", order: 0 });
    await storage.createTask({ content: "Fix login bug", status: "in-progress", priority: "high", order: 1 });
    await storage.createTask({ content: "Update documentation", status: "done", priority: "medium", order: 2 });
    
    console.log("Seeding complete.");
  }
}

// Execute seeding after a delay to ensure tables exist
setTimeout(seedData, 5000);
