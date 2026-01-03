
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  projects: defineTable({
    name: v.string(),
    description: v.string(),
    // We store nodes and edges as JSON blobs for atomic graph consistency
    nodes: v.any(), 
    edges: v.any(),
    createdAt: v.string(),
    lastModified: v.string(),
  }),
});
