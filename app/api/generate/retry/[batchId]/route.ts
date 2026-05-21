import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { generatedPdfs, templates } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generatePDF } from "@/lib/pdfGenerator";
import fs from "fs/promises";
import path from "path";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ batchId: string }> }
) {
  try {
    // ✅ Await the params Promise
    const { batchId } = await params;
    
    // Get original batch
    const batchResult = await db.select().from(generatedPdfs).where(eq(generatedPdfs.batchId, batchId));
    
    if (batchResult.length === 0) {
      return NextResponse.json(
        { success: false, error: "Batch not found" },
        { status: 404 }
      );
    }
    
    const originalBatch = batchResult[0];
    const failedItems = originalBatch.failedItems as any[];
    
    if (!failedItems || failedItems.length === 0) {
      return NextResponse.json(
        { success: false, error: "No failed items to retry" },
        { status: 400 }
      );
    }
    
    // Fetch template
    const templateResult = await db.select().from(templates).where(eq(templates.id, originalBatch.templateId!));
    
    if (templateResult.length === 0) {
      return NextResponse.json(
        { success: false, error: "Template not found" },
        { status: 404 }
      );
    }
    
    const template = templateResult[0];
    const outputDir = path.join(process.cwd(), "generated", "pdfs");
    
    // Regenerate failed items
    const newGeneratedFiles: any[] = [];
    const stillFailedItems: any[] = [];
    let newSuccessCount = 0;
    
    for (const failedItem of failedItems) {
      try {
        const pdfBuffer = await generatePDF({
          data: {
            name: failedItem.name,
            email: "",
            position: "",
            duration: "",
            doj: "",
            offerId: failedItem.offerId,
            location: "",
            hrName: "",
          },
          templateHtml: template.htmlContent,
          outputPath: undefined,
        });
        
        const fileName = `${failedItem.offerId}_${failedItem.name.replace(/\s/g, "_")}.pdf`;
        const filePath = path.join(outputDir, fileName);
        
        await fs.writeFile(filePath, pdfBuffer);
        
        newGeneratedFiles.push({
          name: failedItem.name,
          offerId: failedItem.offerId,
          file: path.join("generated/pdfs", fileName),
          retried: true,
          retriedAt: new Date().toISOString(),
        });
        
        newSuccessCount++;
      } catch (error) {
        stillFailedItems.push({
          ...failedItem,
          retryError: error instanceof Error ? error.message : "Unknown error",
          retriedAt: new Date().toISOString(),
        });
      }
    }
    
    // Update batch record
    const existingGeneratedFiles = (originalBatch.generatedFiles as any[]) || [];
    const updatedGeneratedFiles = [...existingGeneratedFiles, ...newGeneratedFiles];
    
    await db.update(generatedPdfs)
      .set({
        generatedFiles: updatedGeneratedFiles,
        failedItems: stillFailedItems,
        successfulGenerations: originalBatch.successfulGenerations + newSuccessCount,
        failedGenerations: stillFailedItems.length,
        status: stillFailedItems.length === 0 ? "completed" : "partial",
        updatedAt: new Date(),
      })
      .where(eq(generatedPdfs.id, originalBatch.id));
    
    return NextResponse.json({
      success: true,
      retriedCount: newSuccessCount,
      stillFailedCount: stillFailedItems.length,
    });
  } catch (error) {
    console.error("Error retrying failed items:", error);
    return NextResponse.json(
      { success: false, error: "Failed to retry generation" },
      { status: 500 }
    );
  }
}