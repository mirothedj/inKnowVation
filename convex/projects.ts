
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get all projects
export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("projects").order("desc").collect();
  },
});

// Create a new project
export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    nodes: v.any(),
    edges: v.any(),
    createdAt: v.string(),
    lastModified: v.string(),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("projects", args);
    return id;
  },
});

// Update the entire graph state (nodes/edges) for a project
export const updateGraph = mutation({
  args: {
    id: v.id("projects"),
    nodes: v.any(),
    edges: v.any(),
    lastModified: v.string(),
  },
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    await ctx.db.patch(id, rest);
  },
});

// Delete a project
export const remove = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
