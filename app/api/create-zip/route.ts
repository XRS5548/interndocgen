import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import JSZip from "jszip";

interface FileInfo {
  file: string;
  name: string;
  offerId: string;
}

export async function POST(req: NextRequest) {
  try {
    const { files } = await req.json();

    if (!files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No files provided" },
        { status: 400 }
      );
    }

    const zip = new JSZip();
    const pdfDir = path.join(process.cwd(), "generated", "pdfs");

    // Check if PDF directory exists
    if (!fs.existsSync(pdfDir)) {
      return NextResponse.json(
        { success: false, error: "No PDF files found" },
        { status: 404 }
      );
    }

    let addedFiles = 0;

    // Add each file to ZIP
    for (const file of files) {
      const filePath = path.join(pdfDir, file.file);
      
      if (fs.existsSync(filePath)) {
        const fileBuffer = fs.readFileSync(filePath);
        // Create a clean filename for the ZIP
        const zipFileName = `${file.offerId}_${file.name.replace(/\s/g, '_')}.pdf`;
        zip.file(zipFileName, fileBuffer);
        addedFiles++;
      } else {
        console.warn(`File not found: ${filePath}`);
      }
    }

    if (addedFiles === 0) {
      return NextResponse.json(
        { success: false, error: "No valid files found to zip" },
        { status: 404 }
      );
    }

    // Generate ZIP
    const zipBuffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: {
        level: 9,
      },
    });

    const zipFileName = `offer_letters_${Date.now()}.zip`;

    // Return ZIP as download - Fix: Use NextResponse with buffer directly
    return new NextResponse(zipBuffer as any, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${zipFileName}"`,
        "Content-Length": zipBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error creating ZIP:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create ZIP archive" },
      { status: 500 }
    );
  }
}