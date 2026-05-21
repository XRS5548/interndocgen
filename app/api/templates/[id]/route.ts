import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { templates } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ Await the params Promise first
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid template ID" },
        { status: 400 }
      );
    }
    
    const template = await db.select().from(templates).where(eq(templates.id, id));
    
    if (template.length === 0) {
      return NextResponse.json(
        { success: false, error: "Template not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ 
      success: true, 
      template: template[0] 
    });
  } catch (error) {
    console.error("Error fetching template:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch template" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ Await the params Promise
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid template ID" },
        { status: 400 }
      );
    }
    
    const body = await req.json();
    const { name, description, htmlContent, type } = body;
    
    // Validate required fields
    if (!name || !htmlContent) {
      return NextResponse.json(
        { success: false, error: "Name and HTML content are required" },
        { status: 400 }
      );
    }
    
    // Check if template exists
    const existingTemplate = await db.select().from(templates).where(eq(templates.id, id));
    
    if (existingTemplate.length === 0) {
      return NextResponse.json(
        { success: false, error: "Template not found" },
        { status: 404 }
      );
    }
    
    // Check if new name conflicts with other templates (excluding current)
    if (name !== existingTemplate[0].name) {
      const nameConflict = await db.select().from(templates).where(eq(templates.name, name));
      if (nameConflict.length > 0) {
        return NextResponse.json(
          { success: false, error: "Template with this name already exists" },
          { status: 409 }
        );
      }
    }
    
    // Update template
    const [updatedTemplate] = await db.update(templates)
      .set({
        name: name,
        description: description || existingTemplate[0].description,
        htmlContent: htmlContent,
        type: type || existingTemplate[0].type,
        updatedAt: new Date(),
      })
      .where(eq(templates.id, id))
      .returning();
    
    return NextResponse.json({ 
      success: true, 
      template: updatedTemplate 
    });
  } catch (error) {
    console.error("Error updating template:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update template" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ Await the params Promise
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid template ID" },
        { status: 400 }
      );
    }
    
    // Check if template exists
    const existingTemplate = await db.select().from(templates).where(eq(templates.id, id));
    
    if (existingTemplate.length === 0) {
      return NextResponse.json(
        { success: false, error: "Template not found" },
        { status: 404 }
      );
    }
    
    // Soft delete by setting isActive to 0
    await db.update(templates)
      .set({ 
        isActive: 0, 
        updatedAt: new Date() 
      })
      .where(eq(templates.id, id));
    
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