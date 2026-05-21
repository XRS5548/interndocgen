import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const pdfDir = path.join(process.cwd(), "generated", "pdfs");
    
    // Check if directory exists
    if (!fs.existsSync(pdfDir)) {
      return NextResponse.json({
        success: true,
        files: [],
        total: 0,
      });
    }

    const files = fs.readdirSync(pdfDir);
    
    // Filter only PDF files
    const pdfFiles = files.filter(file => file.endsWith('.pdf'));
    
    // Parse file info from filenames
    const generatedFiles = pdfFiles.map(file => {
      // Remove .pdf extension
      let fileName = file.replace('.pdf', '');
      
      // Remove 'offer_letter_' prefix if present
      if (fileName.startsWith('offer_letter_')) {
        fileName = fileName.replace('offer_letter_', '');
      }
      
      // Now the format should be: {sanitizedName}_{offerId}_{timestamp}_{randomString}
      // Or: {name}_{offerId}.pdf (if using old format)
      
      let name = '';
      let offerId = '';
      
      // Method 1: Try to find offerId pattern (usually contains letters and numbers)
      const parts = fileName.split('_');
      
      // Find the part that looks like an offer ID (contains letters and numbers, not just numbers)
      // Offer IDs typically have a pattern like "INF12345", "OFF001", etc.
      let offerIdIndex = -1;
      for (let i = parts.length - 1; i >= 0; i--) {
        const part = parts[i];
        // Check if it looks like an offer ID (mixed letters and numbers, or uppercase letters with numbers)
        if (/[A-Za-z]+\d+/.test(part) || /^[A-Z]{2,}\d+$/.test(part)) {
          offerIdIndex = i;
          offerId = part;
          break;
        }
        // Also check for 13-digit timestamp and skip it
        if (/^\d{13}$/.test(part)) {
          continue;
        }
      }
      
      // Extract name (everything before the offerId)
      if (offerIdIndex > 0) {
        const nameParts = parts.slice(0, offerIdIndex);
        name = nameParts.join(' ').replace(/_/g, ' ');
        // Capitalize each word
        name = name.split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ).join(' ');
      } else {
        // If no offerId found, try to extract from filename
        // Remove timestamp and random string
        let cleanName = fileName.replace(/_\d{13}_[a-z0-9]+$/, '');
        cleanName = cleanName.replace(/offer_letter_/i, '');
        name = cleanName.replace(/_/g, ' ');
        name = name.split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ).join(' ');
        offerId = 'Unknown';
      }
      
      return {
        name: name || 'Unknown Student',
        offerId: offerId || 'Unknown',
        file: file,
      };
    });

    return NextResponse.json({
      success: true,
      files: generatedFiles,
      total: generatedFiles.length,
    });
  } catch (error) {
    console.error("Error fetching generated files:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch generated files",
        files: [],
      },
      { status: 500 }
    );
  }
}