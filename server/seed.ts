import { storage } from "./storage";
import type { InsertDarkwebDocument } from "@shared/schema";

export async function seedDatabase() {
  console.log("Seeding database with sample data...");
  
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
    // Add more sample data as needed
  ];

  for (const doc of sampleDocuments) {
    await storage.createDarkwebDocument(doc);
  }
  
  console.log(`Seeded ${sampleDocuments.length} documents successfully.`);
}

// Run seeding if this file is executed directly
if (process.argv[1]?.includes('seed.ts')) {
  seedDatabase().catch(console.error);
}
