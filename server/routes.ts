import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // CORS middleware
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // Validation schemas
  const threatsQuerySchema = z.object({
    limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 50),
    page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1),
    sort: z.string().optional().default("risk_desc")
  });

  const sitesQuerySchema = z.object({
    limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 20)
  });

  const timeSeriesQuerySchema = z.object({
    from: z.string().optional(),
    to: z.string().optional(),
    interval: z.string().optional().default("day")
  });

  const credentialsQuerySchema = z.object({
    search: z.string().optional().default(""),
    limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 50),
    page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1)
  });

  // API Routes

  // GET /api/summary
  app.get("/api/summary", async (req, res) => {
    try {
      const summary = await storage.getSummary();
      res.json(summary);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch summary" });
    }
  });

  // GET /api/threats
  app.get("/api/threats", async (req, res) => {
    try {
      const query = threatsQuerySchema.parse(req.query);
      const offset = (query.page - 1) * query.limit;
      const result = await storage.getDarkwebDocuments(query.limit, offset, query.sort);
      
      res.json({
        threats: result.documents,
        total: result.total,
        page: query.page,
        limit: query.limit
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid query parameters", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to fetch threats" });
      }
    }
  });

  // GET /api/sites/top
  app.get("/api/sites/top", async (req, res) => {
    try {
      const query = sitesQuerySchema.parse(req.query);
      const sites = await storage.getTopSites(query.limit);
      res.json(sites);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid query parameters", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to fetch top sites" });
      }
    }
  });

  // GET /api/agg/risk_ranges
  app.get("/api/agg/risk_ranges", async (req, res) => {
    try {
      const ranges = await storage.getRiskRanges();
      res.json(ranges);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch risk ranges" });
    }
  });

  // GET /api/agg/labels
  app.get("/api/agg/labels", async (req, res) => {
    try {
      const labels = await storage.getLabels();
      res.json(labels);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch labels" });
    }
  });

  // GET /api/ts
  app.get("/api/ts", async (req, res) => {
    try {
      const query = timeSeriesQuerySchema.parse(req.query);
      const timeSeries = await storage.getTimeSeries(query.from, query.to, query.interval);
      res.json(timeSeries);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid query parameters", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to fetch time series" });
      }
    }
  });

  // GET /api/credentials
  app.get("/api/credentials", async (req, res) => {
    try {
      const query = credentialsQuerySchema.parse(req.query);
      const offset = (query.page - 1) * query.limit;
      const credentials = await storage.searchCredentials(query.search, query.limit, offset);
      res.json(credentials);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid query parameters", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to search credentials" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
