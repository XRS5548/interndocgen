import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { parseExcelFromBuffer } from "@/lib/excelParser";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          message: "No file uploaded",
        },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    const fileExtension = path.extname(file.name).toLowerCase();
    const isValidExtension = ['.xlsx', '.xls'].includes(fileExtension);
    
    if (!allowedTypes.includes(file.type) && !isValidExtension) {
      return NextResponse.json(
        {
          success: false,
          message: "Only xlsx/xls files allowed",
        },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), "uploads", "excelFiles");
    
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Save file with timestamp to avoid conflicts
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${timestamp}_${sanitizedName}`;
    const filePath = path.join(uploadDir, fileName);
    
    fs.writeFileSync(filePath, buffer);

    // Parse Excel from buffer (more reliable than file path)
    const parsedData = await parseExcelFromBuffer(buffer);

    return NextResponse.json({
      success: true,
      fileName: fileName,
      originalName: file.name,
      totalRows: parsedData.length,
      data: parsedData,
    });
    
  } catch (error) {
    console.error("Upload error:", error);
    
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Upload failed",
      },
      {
        status: 500,
      }
    );
  }
}