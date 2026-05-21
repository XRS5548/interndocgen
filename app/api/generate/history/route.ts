import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { generatedPdfs } from "@/db/schema";
import { desc, eq, and } from "drizzle-orm";
import { sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");
    const status = searchParams.get("status");
    const templateId = searchParams.get("templateId");
    
    // Build where conditions
    const conditions = [];
    
    if (status && ["processing", "completed", "failed", "partial"].includes(status)) {
      conditions.push(eq(generatedPdfs.status, status));
    }
    
    if (templateId) {
      conditions.push(eq(generatedPdfs.templateId, parseInt(templateId)));
    }
    
    // Build query with proper typing
    let query = db.select().from(generatedPdfs);
    
    // Apply where conditions if any
    if (conditions.length > 0) {
      // Use 'and' to combine multiple conditions
      query = query.where(and(...conditions)) as typeof query;
    }
    
    // Apply sorting and pagination
    const history = await query
      .orderBy(desc(generatedPdfs.createdAt))
      .limit(limit)
      .offset(offset);
    
    // Get total count (separate query)
    let countQuery = db.select({ count: sql<number>`count(*)` }).from(generatedPdfs);
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions)) as typeof countQuery;
    }
    
    const totalResult = await countQuery;
    const total = Number(totalResult[0]?.count || 0);
    
    return NextResponse.json({
      success: true,
      history,
      pagination: {
        limit,
        offset,
        total,
      },
    });
  } catch (error) {
    console.error("Error fetching generation history:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch history" },
      { status: 500 }
    );
  }
}