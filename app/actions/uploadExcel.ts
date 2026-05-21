// app/actions/uploadExcel.ts
'use server';

import fs from 'fs/promises';
import path from 'path';
import { parseExcel } from '@/lib/excelParser';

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

interface UploadExcelResponse {
  success: boolean;
  fileName?: string;
  totalRows?: number;
  data?: StudentData[];
  error?: string;
  status?: number;
}

const ALLOWED_EXTENSIONS = ['.xlsx', '.xls'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const UPLOAD_DIR = 'uploads/excelFiles';

/**
 * Server Action to upload and parse an Excel file
 */
export async function uploadExcel(formData: FormData): Promise<UploadExcelResponse> {
  try {
    // Extract file from FormData
    const file = formData.get('excelFile') as File | null;
    
    if (!file) {
      return {
        success: false,
        error: 'No file provided',
        status: 400,
      };
    }

    // Validate file type
    const fileExtension = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return {
        success: false,
        error: `Invalid file type. Only ${ALLOWED_EXTENSIONS.join(', ')} files are allowed`,
        status: 400,
      };
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`,
        status: 400,
      };
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Ensure upload directory exists
    await ensureDirectoryExists(UPLOAD_DIR);

    // Generate unique filename to prevent collisions
    const uniqueFileName = generateUniqueFileName(file.name);
    const filePath = path.join(process.cwd(), UPLOAD_DIR, uniqueFileName);

    // Save file to disk
    await fs.writeFile(filePath, buffer);

    // Parse Excel file - parseExcel returns StudentData[] directly
    let parsedData: StudentData[];
    try {
      parsedData = await parseExcel(filePath);
    } catch (parseError) {
      // Delete the uploaded file if parsing fails
      await fs.unlink(filePath).catch(() => {});
      
      return {
        success: false,
        error: parseError instanceof Error ? parseError.message : 'Failed to parse Excel file',
        status: 422,
      };
    }

    // Validate parsed data
    if (!parsedData || !Array.isArray(parsedData)) {
      await fs.unlink(filePath).catch(() => {});
      
      return {
        success: false,
        error: 'Invalid data format returned from Excel parser',
        status: 422,
      };
    }

    if (parsedData.length === 0) {
      await fs.unlink(filePath).catch(() => {});
      
      return {
        success: false,
        error: 'Excel file contains no valid data rows',
        status: 422,
      };
    }

    // Validate each row has required fields
    const validationResult = validateStudentData(parsedData);
    if (!validationResult.isValid) {
      await fs.unlink(filePath).catch(() => {});
      
      return {
        success: false,
        error: validationResult.error,
        status: 422,
      };
    }

    // Return success response
    return {
      success: true,
      fileName: uniqueFileName,
      totalRows: parsedData.length,
      data: parsedData,
      status: 200,
    };

  } catch (error) {
    console.error('Error in uploadExcel server action:', error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
      status: 500,
    };
  }
}

/**
 * Validate student data array has all required fields
 */
function validateStudentData(data: StudentData[]): { isValid: boolean; error?: string } {
  const requiredFields: (keyof StudentData)[] = [
    'name', 'email', 'position', 'duration', 'doj', 'offerId', 'location', 'hrName'
  ];
  
  const errors: string[] = [];

  for (let i = 0; i < data.length; i++) {
    const student = data[i];
    const missingFields = requiredFields.filter(field => !student[field] || student[field].toString().trim() === '');
    
    if (missingFields.length > 0) {
      errors.push(`Row ${i + 1}: Missing required fields: ${missingFields.join(', ')}`);
    }

    // Validate email format
    if (student.email && !isValidEmail(student.email)) {
      errors.push(`Row ${i + 1}: Invalid email format: ${student.email}`);
    }

    // Validate date format (DOJ)
    if (student.doj && !isValidDate(student.doj)) {
      errors.push(`Row ${i + 1}: Invalid date format for DOJ: ${student.doj}. Please use YYYY-MM-DD format`);
    }

    // Validate offerId is not empty
    if (student.offerId && student.offerId.trim() === '') {
      errors.push(`Row ${i + 1}: Offer ID cannot be empty`);
    }
  }

  if (errors.length > 0) {
    return {
      isValid: false,
      error: `Validation failed:\n${errors.join('\n')}`,
    };
  }

  return { isValid: true };
}

/**
 * Validate email format
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate date format (YYYY-MM-DD)
 */
function isValidDate(dateString: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  
  const date = new Date(dateString);
  const timestamp = date.getTime();
  if (isNaN(timestamp)) return false;
  
  return date.toISOString().split('T')[0] === dateString;
}

/**
 * Ensure the upload directory exists, create it if not
 */
async function ensureDirectoryExists(dirPath: string): Promise<void> {
  const fullPath = path.join(process.cwd(), dirPath);
  
  try {
    await fs.access(fullPath);
  } catch {
    // Directory doesn't exist, create it recursively
    await fs.mkdir(fullPath, { recursive: true });
  }
}

/**
 * Generate unique filename with timestamp to prevent collisions
 */
function generateUniqueFileName(originalName: string): string {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 8);
  const extension = path.extname(originalName);
  const baseName = path.basename(originalName, extension);
  const sanitizedBaseName = baseName.replace(/[^a-zA-Z0-9]/g, '_');
  
  return `${sanitizedBaseName}_${timestamp}_${randomString}${extension}`;
}