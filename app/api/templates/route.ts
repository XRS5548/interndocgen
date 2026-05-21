import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { templates } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const type = searchParams.get("type");
    
    let query = db.select().from(templates).where(eq(templates.isActive, 1));
    
    if (type && (type === "offerletter" || type === "certificate")) {
      query = db.select().from(templates).where(eq(templates.type, type));
    }
    
    const allTemplates = await query.orderBy(desc(templates.createdAt));
    
    return NextResponse.json({ 
      success: true, 
      templates: allTemplates 
    });
  } catch (error) {
    console.error("Error fetching templates:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch templates" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, htmlContent, type } = body;
    
    // Validate required fields
    if (!name || !htmlContent) {
      return NextResponse.json(
        { success: false, error: "Name and HTML content are required" },
        { status: 400 }
      );
    }
    
    // Check if template with same name exists
    const existingTemplate = await db.select().from(templates).where(eq(templates.name, name));
    
    if (existingTemplate.length > 0) {
      return NextResponse.json(
        { success: false, error: "Template with this name already exists" },
        { status: 409 }
      );
    }
    
    // Insert new template
    const [newTemplate] = await db.insert(templates).values({
      name,
      description: description || "",
      htmlContent,
      type: type || "offerletter",
      isActive: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    
    return NextResponse.json({ 
      success: true, 
      template: newTemplate 
    });
  } catch (error) {
    console.error("Error creating template:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create template" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const id = searchParams.get("id");
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Template ID is required" },
        { status: 400 }
      );
    }
    
    // Soft delete by setting isActive to 0
    await db.update(templates)
      .set({ isActive: 0, updatedAt: new Date() })
      .where(eq(templates.id, parseInt(id)));
    
    return NextResponse.json({ 
      success: true, 
      message: "Template deleted successfully" 
    });
  } catch (error) {
    console.error("Error deleting template:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete template" },
      { status: 500 }
    );
  }
}