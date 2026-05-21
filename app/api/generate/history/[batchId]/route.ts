import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { generatedPdfs, templates } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ batchId: string }> }
) {
  try {
    // ✅ Await the params Promise first
    const { batchId } = await params;
    
    const result = await db.select().from(generatedPdfs).where(eq(generatedPdfs.batchId, batchId));
    
    if (result.length === 0) {
      return NextResponse.json(
        { success: false, error: "Batch not found" },
        { status: 404 }
      );
    }
    
    const batch = result[0];
    
    // Get template details if template exists
    let template = null;
    if (batch.templateId) {
      const templateResult = await db.select().from(templates).where(eq(templates.id, batch.templateId));
      if (templateResult.length > 0) {
        template = templateResult[0];
      }
    }
    
    return NextResponse.json({
      success: true,
      batch,
      template,
    });
  } catch (error) {
    console.error("Error fetching batch details:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch batch details" },
      { status: 500 }
    );
  }
}