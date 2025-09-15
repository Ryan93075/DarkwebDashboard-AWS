import { type User, type InsertUser, type DarkwebDocument, type InsertDarkwebDocument } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Darkweb document operations
  getDarkwebDocuments(limit?: number, offset?: number, sort?: string): Promise<{ documents: DarkwebDocument[], total: number }>;
  createDarkwebDocument(doc: InsertDarkwebDocument): Promise<DarkwebDocument>;
  getSummary(): Promise<{ total_threats: number; critical_threats: number; last_updated: string }>;
  getTopSites(limit?: number): Promise<{ onionurl: string; max_risk: number; last_seen: string; label: string }[]>;
  getRiskRanges(): Promise<{ range: string; count: number }[]>;
  getLabels(): Promise<{ name: string; value: number }[]>;
  getTimeSeries(from?: string, to?: string, interval?: string): Promise<{ date: string; count: number; avg_risk: number }[]>;
  searchCredentials(search?: string, limit?: number, offset?: number): Promise<{ onionurl: string; credential: string; risk_score: number; timestamp: string }[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private darkwebDocuments: Map<string, DarkwebDocument>;

  constructor() {
    this.users = new Map();
    this.darkwebDocuments = new Map();
    this.seedData();
  }

  private seedData() {
    const sampleDocuments: InsertDarkwebDocument[] = [
      {
        onionurl: "darkmarket247.onion",
        label: "Threat",
        risk_score: 94,
        urgency: "high",
        credentials: ["john.doe@company.com", "admin123"],
        action_suggestion: "notify-corp"
      },
      {
        onionurl: "leakscape.onion",
        label: "Threat",
        risk_score: 89,
        urgency: "high",
        credentials: ["admin@corp.com", "password123"],
        action_suggestion: "block-user"
      },
      {
        onionurl: "credentials4u.onion",
        label: "Threat",
        risk_score: 78,
        urgency: "medium",
        credentials: ["banking@mail.com", "user456"],
        action_suggestion: "alert-bank"
      },
      {
        onionurl: "safehaven.onion",
        label: "Benign",
        risk_score: 23,
        urgency: "low",
        credentials: ["info@safe.com"],
        action_suggestion: "monitor"
      },
      {
        onionurl: "marketplace3.onion",
        label: "Medium",
        risk_score: 65,
        urgency: "medium",
        credentials: ["user789@test.com", "trader123"],
        action_suggestion: "monitor"
      },
      {
        onionurl: "cryptoexchange.onion",
        label: "Threat",
        risk_score: 82,
        urgency: "high",
        credentials: ["crypto@exchange.com", "wallet456"],
        action_suggestion: "freeze-account"
      },
      {
        onionurl: "drugmarket.onion",
        label: "Threat",
        risk_score: 91,
        urgency: "high",
        credentials: ["dealer@dark.com", "supplier789"],
        action_suggestion: "law-enforcement"
      },
      {
        onionurl: "forums.onion",
        label: "Medium",
        risk_score: 45,
        urgency: "low",
        credentials: ["member@forum.com"],
        action_suggestion: "monitor"
      },
      {
        onionurl: "news.onion",
        label: "Benign",
        risk_score: 15,
        urgency: "low",
        credentials: ["editor@news.com"],
        action_suggestion: "whitelist"
      },
      {
        onionurl: "hacker-tools.onion",
        label: "Threat",
        risk_score: 88,
        urgency: "high",
        credentials: ["hacker@tools.com", "exploit123"],
        action_suggestion: "block-domain"
      },
      {
        onionurl: "socialnet.onion",
        label: "Medium",
        risk_score: 52,
        urgency: "medium",
        credentials: ["social@net.com", "user321"],
        action_suggestion: "monitor"
      },
      {
        onionurl: "whistleblower.onion",
        label: "Benign",
        risk_score: 28,
        urgency: "low",
        credentials: ["source@leak.com"],
        action_suggestion: "protect-source"
      },
      {
        onionurl: "illegal-content.onion",
        label: "Threat",
        risk_score: 96,
        urgency: "high",
        credentials: ["admin@illegal.com", "moderator456"],
        action_suggestion: "law-enforcement"
      },
      {
        onionurl: "privacy-tools.onion",
        label: "Benign",
        risk_score: 20,
        urgency: "low",
        credentials: ["privacy@tools.com"],
        action_suggestion: "whitelist"
      },
      {
        onionurl: "ransomware.onion",
        label: "Threat",
        risk_score: 98,
        urgency: "high",
        credentials: ["ransom@ware.com", "victim123"],
        action_suggestion: "immediate-response"
      },
      {
        onionurl: "marketplace-drugs.onion",
        label: "Threat",
        risk_score: 85,
        urgency: "high",
        credentials: ["seller@drugs.com", "buyer789"],
        action_suggestion: "law-enforcement"
      },
      {
        onionurl: "tech-support.onion",
        label: "Medium",
        risk_score: 38,
        urgency: "low",
        credentials: ["support@tech.com"],
        action_suggestion: "monitor"
      },
      {
        onionurl: "financial-fraud.onion",
        label: "Threat",
        risk_score: 87,
        urgency: "high",
        credentials: ["fraud@finance.com", "scammer456"],
        action_suggestion: "alert-banks"
      },
      {
        onionurl: "research.onion",
        label: "Benign",
        risk_score: 12,
        urgency: "low",
        credentials: ["researcher@study.com"],
        action_suggestion: "whitelist"
      },
      {
        onionurl: "identity-theft.onion",
        label: "Threat",
        risk_score: 93,
        urgency: "high",
        credentials: ["stolen@identity.com", "victim456"],
        action_suggestion: "notify-victims"
      }
    ];

    sampleDocuments.forEach(doc => {
      this.createDarkwebDocument(doc);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getDarkwebDocuments(limit = 50, offset = 0, sort = "risk_desc"): Promise<{ documents: DarkwebDocument[], total: number }> {
    const docs = Array.from(this.darkwebDocuments.values());
    
    // Apply sorting
    docs.sort((a, b) => {
      switch (sort) {
        case "risk_desc":
          return b.risk_score - a.risk_score;
        case "risk_asc":
          return a.risk_score - b.risk_score;
        case "timestamp_desc":
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        case "timestamp_asc":
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        default:
          return b.risk_score - a.risk_score;
      }
    });

    return {
      documents: docs.slice(offset, offset + limit),
      total: docs.length
    };
  }

  async createDarkwebDocument(insertDoc: InsertDarkwebDocument): Promise<DarkwebDocument> {
    const id = randomUUID();
    const doc: DarkwebDocument = { 
      ...insertDoc, 
      id, 
      timestamp: new Date(),
      credentials: insertDoc.credentials as string[]
    };
    this.darkwebDocuments.set(id, doc);
    return doc;
  }

  async getSummary(): Promise<{ total_threats: number; critical_threats: number; last_updated: string }> {
    const docs = Array.from(this.darkwebDocuments.values());
    const totalThreats = docs.length;
    const criticalThreats = docs.filter(doc => doc.risk_score > 50 || doc.urgency === "high").length;
    const lastUpdated = new Date().toISOString();

    return {
      total_threats: totalThreats,
      critical_threats: criticalThreats,
      last_updated: lastUpdated
    };
  }

  async getTopSites(limit = 20): Promise<{ onionurl: string; max_risk: number; last_seen: string; label: string }[]> {
    const docs = Array.from(this.darkwebDocuments.values());
    
    // Group by onionurl and get max risk
    const siteMap = new Map<string, { max_risk: number; last_seen: string; label: string }>();
    
    docs.forEach(doc => {
      const existing = siteMap.get(doc.onionurl);
      if (!existing || doc.risk_score > existing.max_risk) {
        siteMap.set(doc.onionurl, {
          max_risk: doc.risk_score,
          last_seen: doc.timestamp.toISOString(),
          label: doc.label
        });
      }
    });

    return Array.from(siteMap.entries())
      .map(([onionurl, data]) => ({ onionurl, ...data }))
      .sort((a, b) => b.max_risk - a.max_risk)
      .slice(0, limit);
  }

  async getRiskRanges(): Promise<{ range: string; count: number }[]> {
    const docs = Array.from(this.darkwebDocuments.values());
    
    const ranges = [
      { range: "0-10", min: 0, max: 10, count: 0 },
      { range: "11-50", min: 11, max: 50, count: 0 },
      { range: "51-100", min: 51, max: 100, count: 0 }
    ];

    docs.forEach(doc => {
      const range = ranges.find(r => doc.risk_score >= r.min && doc.risk_score <= r.max);
      if (range) range.count++;
    });

    return ranges.map(({ range, count }) => ({ range, count }));
  }

  async getLabels(): Promise<{ name: string; value: number }[]> {
    const docs = Array.from(this.darkwebDocuments.values());
    const labelCounts = new Map<string, number>();

    docs.forEach(doc => {
      labelCounts.set(doc.label, (labelCounts.get(doc.label) || 0) + 1);
    });

    return Array.from(labelCounts.entries()).map(([name, value]) => ({ name, value }));
  }

  async getTimeSeries(from?: string, to?: string, interval = "day"): Promise<{ date: string; count: number; avg_risk: number }[]> {
    const docs = Array.from(this.darkwebDocuments.values());
    
    // Generate time series for the last 15 days
    const series: { date: string; count: number; avg_risk: number }[] = [];
    const now = new Date();
    
    for (let i = 14; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Simulate some data variation
      const count = Math.floor(Math.random() * 50) + 10;
      const avg_risk = Math.floor(Math.random() * 40) + 40;
      
      series.push({
        date: dateStr,
        count,
        avg_risk
      });
    }

    return series;
  }

  async searchCredentials(search = "", limit = 50, offset = 0): Promise<{ onionurl: string; credential: string; risk_score: number; timestamp: string }[]> {
    const docs = Array.from(this.darkwebDocuments.values());
    const results: { onionurl: string; credential: string; risk_score: number; timestamp: string }[] = [];

    docs.forEach(doc => {
      doc.credentials.forEach(credential => {
        if (!search || credential.toLowerCase().includes(search.toLowerCase())) {
          results.push({
            onionurl: doc.onionurl,
            credential,
            risk_score: doc.risk_score,
            timestamp: doc.timestamp.toISOString()
          });
        }
      });
    });

    return results.slice(offset, offset + limit);
  }
}

export const storage = new MemStorage();
