import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const fileName = searchParams.get("fileName");
    const filePath = searchParams.get("path");

    // Get the filename from either parameter
    let targetFile = fileName;
    if (!targetFile && filePath) {
      targetFile = path.basename(filePath);
    }

    if (!targetFile) {
      return NextResponse.json(
        { error: "File name is required" },
        { status: 400 }
      );
    }

    // Security: Prevent directory traversal
    const safeFileName = path.basename(targetFile);
    const pdfPath = path.join(process.cwd(), "generated", "pdfs", safeFileName);
    
    console.log("Looking for PDF at:", pdfPath);
    
    if (!fs.existsSync(pdfPath)) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    const fileBuffer = fs.readFileSync(pdfPath);
    const stats = fs.statSync(pdfPath);
    
    console.log(`Sending PDF: ${safeFileName}, Size: ${stats.size} bytes`);
    
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "Content-Length": stats.size.toString(),
      },
    });
  } catch (error) {
    console.error("Error downloading PDF:", error);
    return NextResponse.json(
      { error: "Failed to download PDF" },
      { status: 500 }
    );
  }
}