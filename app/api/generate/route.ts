import { NextRequest, NextResponse } from "next/server";
import { generatePDF } from "@/lib/pdfGenerator";
import { db } from "@/db";
import { templates, generatedPdfs } from "@/db/schema";
import { eq } from "drizzle-orm";
import fs from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  let batchId = null;
  
  try {
    const { students, actionType, templateId } = await req.json();
    const clientIp = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    const userAgent = req.headers.get("user-agent") || "";

    if (!students || !Array.isArray(students) || students.length === 0) {
      return NextResponse.json(
        { success: false, error: "No students provided" },
        { status: 400 }
      );
    }

    // Fetch template from database
    const templateResult = await db.select().from(templates).where(eq(templates.id, templateId));
    
    if (templateResult.length === 0) {
      return NextResponse.json(
        { success: false, error: "Template not found" },
        { status: 404 }
      );
    }

    const template = templateResult[0];
    const outputDir = path.join(process.cwd(), "generated", "pdfs");
    
    // Ensure directory exists
    await fs.mkdir(outputDir, { recursive: true });

    // Generate unique batch ID
    batchId = `${Date.now()}_${randomBytes(8).toString("hex")}`;
    const startedAt = new Date();

    // Create batch record in database
    const [batchRecord] = await db.insert(generatedPdfs).values({
      batchId,
      templateId: template.id,
      templateName: template.name,
      documentType: actionType,
      totalStudents: students.length,
      successfulGenerations: 0,
      failedGenerations: 0,
      status: "processing",
      generatedBy: "system", // You can get from session if you have auth
      clientIp,
      userAgent,
      startedAt,
    }).returning();

    const generatedFiles: Array<{ name: string; offerId: string; file: string; size?: number; generatedAt?: string }> = [];
    const failedItems: Array<{ offerId: string; name: string; error: string; timestamp?: string }> = [];
    
    let successfulCount = 0;
    let failedCount = 0;

    for (const student of students) {
      try {
        const startTime = Date.now();
        
        // Generate PDF using template from database
        const pdfBuffer = await generatePDF({
          data: student,
          templateHtml: template.htmlContent,
          outputPath: undefined,
        });

        const fileName = `${student.offerId}_${student.name.replace(/\s/g, "_")}.pdf`;
        const filePath = path.join(outputDir, fileName);
        
        await fs.writeFile(filePath, pdfBuffer);
        
        const fileStats = await fs.stat(filePath);
        const generationTime = Date.now() - startTime;
        
        generatedFiles.push({
          name: student.name,
          offerId: student.offerId,
          file: path.join("generated/pdfs", fileName),
          size: fileStats.size,
          generatedAt: new Date().toISOString(),
        });
        
        successfulCount++;
      } catch (error) {
        console.error(`Error generating PDF for ${student.name}:`, error);
        failedItems.push({
          offerId: student.offerId,
          name: student.name,
          error: error instanceof Error ? error.message : "Unknown error",
          timestamp: new Date().toISOString(),
        });
        failedCount++;
      }
    }

    // Update batch record with results
    const completedAt = new Date();
    const status = failedCount === 0 ? "completed" : (successfulCount > 0 ? "partial" : "failed");
    
    await db.update(generatedPdfs)
      .set({
        successfulGenerations: successfulCount,
        failedGenerations: failedCount,
        generatedFiles: generatedFiles,
        failedItems: failedItems,
        status: status,
        completedAt: completedAt,
        updatedAt: new Date(),
      })
      .where(eq(generatedPdfs.id, batchRecord.id));

    return NextResponse.json({
      success: true,
      total: successfulCount,
      files: generatedFiles,
      batchId: batchId,
      status: status,
    });
  } catch (error) {
    console.error("Error in generate API:", error);
    
    // Update batch record as failed if it was created
    if (batchId) {
      try {
        await db.update(generatedPdfs)
          .set({
            status: "failed",
            completedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(generatedPdfs.batchId, batchId));
      } catch (dbError) {
        console.error("Error updating batch status:", dbError);
      }
    }
    
    return NextResponse.json(
      { success: false, error: "Failed to generate documents" },
      { status: 500 }
    );
  }
}