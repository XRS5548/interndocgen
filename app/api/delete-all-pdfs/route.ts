import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function DELETE(req: NextRequest) {
  try {
    let totalDeleted = 0;
    const errors: any[] = [];
    
    // 1. Delete ALL PDF files from generated/pdfs
    const pdfDir = path.join(process.cwd(), "generated", "pdfs");
    try {
      await fs.access(pdfDir);
      const files = await fs.readdir(pdfDir);
      
      for (const file of files) {
        const filePath = path.join(pdfDir, file);
        const stat = await fs.stat(filePath);
        
        if (stat.isFile()) {
          // Delete PDF files
          if (file.toLowerCase().endsWith(".pdf")) {
            try {
              await fs.unlink(filePath);
              totalDeleted++;
              console.log(`Deleted PDF: ${file}`);
            } catch (error) {
              errors.push({ file, error: "Failed to delete PDF" });
            }
          }
          // Delete metadata files as well
          else if (file.toLowerCase().endsWith(".meta.json")) {
            try {
              await fs.unlink(filePath);
              console.log(`Deleted metadata: ${file}`);
            } catch (error) {
              // Ignore metadata deletion errors
            }
          }
        }
      }
    } catch (error) {
      console.log("PDF directory not found or empty");
    }
    
    // 2. Delete ALL ZIP files from generated/zips
    const zipDir = path.join(process.cwd(), "generated", "zips");
    try {
      await fs.access(zipDir);
      const zipFiles = await fs.readdir(zipDir);
      
      console.log(`Found ${zipFiles.length} files in ZIP directory`);
      
      for (const file of zipFiles) {
        const filePath = path.join(zipDir, file);
        const stat = await fs.stat(filePath);
        
        if (stat.isFile() && file.toLowerCase().endsWith(".zip")) {
          try {
            await fs.unlink(filePath);
            totalDeleted++;
            console.log(`Deleted ZIP: ${file}`);
          } catch (error) {
            errors.push({ file, error: "Failed to delete ZIP" });
          }
        }
      }
    } catch (error) {
      console.log("ZIP directory not found");
    }
    
    // Return response
    if (errors.length > 0) {
      return NextResponse.json({
        success: true,
        deletedCount: totalDeleted,
        errors: errors,
        message: `Deleted ${totalDeleted} files (${errors.length} errors)`,
      });
    }
    
    return NextResponse.json({
      success: true,
      deletedCount: totalDeleted,
      message: `Successfully deleted ${totalDeleted} files (PDFs + ZIPs)`,
    });
    
  } catch (error) {
    console.error("Error deleting files:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to delete files" 
      },
      { status: 500 }
    );
  }
}