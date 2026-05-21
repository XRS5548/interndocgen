// lib/zipGenerator.ts - Simplified Version
import fs from "fs";
import path from "path";
import JSZip from "jszip";

interface FileItem {
  name: string;
  offerId: string;
  file: string;
}

interface ZipOptions {
  compression?: boolean;
  compressionLevel?: number;
}

export async function createZip(files: FileItem[], options?: ZipOptions): Promise<string> {
  try {
    const zipDir = path.join(process.cwd(), "generated", "zips");
    
    if (!fs.existsSync(zipDir)) {
      fs.mkdirSync(zipDir, { recursive: true });
    }

    const timestamp = Date.now();
    const zipName = `offer_letters_${timestamp}.zip`;
    const zipPath = path.join(zipDir, zipName);
    
    const zip = new JSZip();
    let addedFiles = 0;
    
    for (const item of files) {
      // Find PDF file
      const pdfDir = path.join(process.cwd(), "generated", "pdfs");
      let filePath = path.join(pdfDir, item.file);
      
      // If file not found, try with just filename
      if (!fs.existsSync(filePath)) {
        filePath = path.join(pdfDir, path.basename(item.file));
      }
      
      if (fs.existsSync(filePath)) {
        const fileBuffer = fs.readFileSync(filePath);
        
        // Clean filename for ZIP: {offerId}_{name}.pdf
        const cleanName = item.name.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
        const zipFileName = `${item.offerId}_${cleanName}.pdf`;
        
        zip.file(zipFileName, fileBuffer);
        addedFiles++;
        console.log(`✅ Added: ${zipFileName}`);
      } else {
        console.warn(`❌ File not found: ${item.file}`);
      }
    }
    
    if (addedFiles === 0) {
      throw new Error("No valid files found to add to ZIP");
    }
    
    const zipBuffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: options?.compression !== false ? "DEFLATE" : "STORE",
      compressionOptions: { level: options?.compressionLevel ?? 9 },
    });
    
    fs.writeFileSync(zipPath, zipBuffer);
    console.log(`✅ ZIP Created: ${zipName} (${addedFiles} files)`);
    
    return `/generated/zips/${zipName}`;
    
  } catch (error) {
    console.error("Error creating ZIP:", error);
    throw error;
  }
}

// Simple function to get all PDF files
export async function getAllPDFFiles(): Promise<FileItem[]> {
  try {
    const pdfDir = path.join(process.cwd(), "generated", "pdfs");
    
    if (!fs.existsSync(pdfDir)) {
      console.log("PDF directory not found");
      return [];
    }
    
    const files = fs.readdirSync(pdfDir);
    const pdfFiles = files.filter(file => file.endsWith('.pdf'));
    
    const fileItems: FileItem[] = pdfFiles.map(file => {
      const nameWithoutExt = file.replace('.pdf', '');
      
      // Simple parsing: offerId_name.ext
      const underscoreIndex = nameWithoutExt.indexOf('_');
      
      let offerId = '';
      let name = '';
      
      if (underscoreIndex > 0) {
        offerId = nameWithoutExt.substring(0, underscoreIndex);
        let namePart = nameWithoutExt.substring(underscoreIndex + 1);
        // Remove timestamp if present
        namePart = namePart.replace(/_\d{13}$/, '');
        namePart = namePart.replace(/_[a-z0-9]{6}$/, '');
        name = namePart.replace(/_/g, ' ');
      } else {
        offerId = 'UNKNOWN';
        name = nameWithoutExt.replace(/_/g, ' ');
      }
      
      // Clean up name
      name = name.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ).join(' ').trim();
      
      if (!name) name = 'Student';
      
      return { name, offerId, file };
    });
    
    return fileItems;
    
  } catch (error) {
    console.error("Error getting PDF files:", error);
    return [];
  }
}