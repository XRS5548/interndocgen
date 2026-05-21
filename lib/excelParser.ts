// lib/excelParser.ts
import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

interface StudentData {
  name: string;
  email: string;
  position: string;
  duration: string;
  doj: string;
  offerId: string;
  location: string;
  hrName: string;
}

/**
 * Parse Excel file from buffer (recommended for Next.js)
 */
export async function parseExcelFromBuffer(buffer: Buffer): Promise<StudentData[]> {
  try {
    // Read workbook from buffer
    const workbook = XLSX.read(buffer, {
      type: 'buffer',
      cellDates: false,
    });

    // Get first sheet
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Convert to JSON with proper formatting
    // Remove defval as it's not supported, handle empty cells manually
    const rawData: any[] = XLSX.utils.sheet_to_json(worksheet, {
      raw: false,
      defval: '', // This is actually supported in newer versions, but TypeScript may complain
    }) as any[];

    if (!rawData || rawData.length === 0) {
      throw new Error('Excel file contains no data');
    }

    // Map and validate data
    const students: StudentData[] = rawData.map((row, index) => {
      // Normalize column names (handle different cases and spaces)
      const normalizedRow: any = {};
      Object.keys(row).forEach(key => {
        const normalizedKey = key.toLowerCase().replace(/\s/g, '');
        // Handle empty values
        const value = row[key];
        normalizedRow[normalizedKey] = (value !== undefined && value !== null && value !== '') ? String(value).trim() : '';
      });

      const student: StudentData = {
        name: normalizedRow.name || normalizedRow.studentname || '',
        email: normalizedRow.email || '',
        position: normalizedRow.position || normalizedRow.internshipposition || '',
        duration: normalizedRow.duration || '',
        doj: normalizedRow.doj || normalizedRow.dateofjoining || '',
        offerId: normalizedRow.offerid || normalizedRow.offerId || '',
        location: normalizedRow.location || '',
        hrName: normalizedRow.hrname || normalizedRow.hrName || '',
      };

      // Validate required fields
      const missingFields: string[] = [];
      if (!student.name) missingFields.push('Name');
      if (!student.email) missingFields.push('Email');
      if (!student.position) missingFields.push('Position');
      if (!student.offerId) missingFields.push('OfferID');

      if (missingFields.length > 0) {
        console.warn(`Row ${index + 2} missing fields: ${missingFields.join(', ')}`);
      }

      return student;
    }).filter(student => student.name && student.email); // Filter out completely empty rows

    if (students.length === 0) {
      throw new Error('No valid student data found in Excel file');
    }

    return students;
  } catch (error) {
    console.error('Error parsing Excel:', error);
    throw new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse Excel file from buffer with more robust error handling
 */
export async function parseExcelBuffer(buffer: Buffer): Promise<StudentData[]> {
  try {
    // Read workbook from buffer
    const workbook = XLSX.read(buffer, {
      type: 'buffer',
      cellDates: true,
      cellNF: false,
      cellText: true,
    });

    // Get first sheet
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    
    // Convert sheet to JSON with custom handling for empty cells
    const rawData: any[] = XLSX.utils.sheet_to_json(worksheet, {
      raw: false,
      header: 1, // Get as 2D array first to handle empty cells better
    }) as any[];

    if (!rawData || rawData.length < 2) {
      throw new Error('Excel file contains no data rows');
    }

    // Get headers from first row
    const headers = rawData[0].map((h: any) => 
      String(h || '').toLowerCase().replace(/\s/g, '')
    );
    
    // Map data rows to objects
    const students: StudentData[] = [];
    
    for (let i = 1; i < rawData.length; i++) {
      const row = rawData[i];
      if (!row || row.every((cell: any) => !cell || cell === '')) continue; // Skip empty rows
      
      const student: StudentData = {
        name: '',
        email: '',
        position: '',
        duration: '',
        doj: '',
        offerId: '',
        location: '',
        hrName: '',
      };
      
      // Map each column based on header
      headers.forEach((header: string, colIndex: number) => {
        const value = row[colIndex] ? String(row[colIndex]).trim() : '';
        
        if (header.includes('name') || header === 'studentname') {
          student.name = value;
        } else if (header.includes('email')) {
          student.email = value;
        } else if (header.includes('position') || header.includes('internshipposition')) {
          student.position = value;
        } else if (header.includes('duration')) {
          student.duration = value;
        } else if (header.includes('doj') || header.includes('dateofjoining')) {
          student.doj = value;
        } else if (header.includes('offerid') || header.includes('offer')) {
          student.offerId = value;
        } else if (header.includes('location')) {
          student.location = value;
        } else if (header.includes('hrname') || header.includes('hr')) {
          student.hrName = value;
        }
      });
      
      // Only add if has minimum required data
      if (student.name && student.email && student.offerId) {
        // Validate required fields
        const missingFields: string[] = [];
        if (!student.name) missingFields.push('Name');
        if (!student.email) missingFields.push('Email');
        if (!student.position) missingFields.push('Position');
        if (!student.offerId) missingFields.push('OfferID');
        if (!student.duration) missingFields.push('Duration');
        if (!student.doj) missingFields.push('DOJ');
        if (!student.location) missingFields.push('Location');
        if (!student.hrName) missingFields.push('HRName');

        if (missingFields.length > 0) {
          console.warn(`Row ${i + 1} missing fields: ${missingFields.join(', ')}`);
        }
        
        students.push(student);
      }
    }

    if (students.length === 0) {
      throw new Error('No valid student data found in Excel file');
    }

    return students;
  } catch (error) {
    console.error('Error parsing Excel:', error);
    throw new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Legacy function for file path (kept for compatibility)
 */
export async function parseExcel(filePath: string): Promise<StudentData[]> {
  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    // Read file as buffer
    const fileBuffer = fs.readFileSync(filePath);
    
    // Use buffer parser
    return await parseExcelBuffer(fileBuffer);
  } catch (error) {
    console.error('Error in parseExcel:', error);
    throw new Error(`Failed parsing excel: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Export the main parser as default
export default parseExcelFromBuffer;