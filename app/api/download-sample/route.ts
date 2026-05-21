import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function GET() {
  try {
    const sampleData = [
      {
        Name: "John Doe",
        Email: "john.doe@example.com",
        Position: "Software Engineer Intern",
        Duration: "6 months",
        DOJ: "2024-06-01",
        OfferID: "INF001",
        Location: "New York",
        HRName: "Jane Smith",
      },
      {
        Name: "Jane Doe",
        Email: "jane.doe@example.com",
        Position: "Product Manager Intern",
        Duration: "3 months",
        DOJ: "2024-07-01",
        OfferID: "INF002",
        Location: "San Francisco",
        HRName: "John Smith",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": "attachment; filename=sample_students.xlsx",
      },
    });
  } catch (error) {
    console.error("Error generating sample:", error);
    return NextResponse.json(
      { error: "Failed to generate sample file" },
      { status: 500 }
    );
  }
}