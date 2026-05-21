import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { templates } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const templateId = searchParams.get("id");
    const templateName = searchParams.get("name");
    
    let template = null;
    
    if (templateId) {
      const result = await db.select().from(templates).where(eq(templates.id, parseInt(templateId)));
      template = result[0];
    } else if (templateName) {
      const result = await db.select().from(templates).where(eq(templates.name, templateName));
      template = result[0];
    }
    
    if (!template) {
      return new NextResponse("Template not found", { status: 404 });
    }
    
    let html = template.htmlContent;
    
    // Replace placeholders with sample data for preview
    const sampleData = {
      name: "John Doe",
      email: "john.doe@example.com",
      position: "Software Engineer Intern",
      duration: "6 months",
      doj: "2024-06-01",
      offerId: "INF12345",
      location: "New York",
      hrName: "Jane Smith",
      date: new Date().toLocaleDateString(),
    };
    
    Object.entries(sampleData).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{${key}}}`, "g"), value);
    });
    
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html",
      },
    });
  } catch (error) {
    console.error("Error previewing template:", error);
    return new NextResponse("Error loading preview", { status: 500 });
  }
}