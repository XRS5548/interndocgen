// app/actions/createZip.ts
'use server';

import fs from 'fs/promises';
import path from 'path';
import { createZip as generateZipArchive } from '@/lib/zipGenerator';

interface PDFFile {
  name: string;
  offerId: string;
  file: string;
}

interface ZipFileInput {
  sourcePath: string;
  outputPath: string;
}

interface CreateZipResponse {
  success: boolean;
  zipPath?: string;
  zipFileName?: string;
  totalFiles?: number;
  error?: string;
  status?: number;
}

interface ValidationResult {
  isValid: boolean;
  error?: string;
  validFiles: PDFFile[];
}

const ZIP_OUTPUT_DIR = 'generated/zips';
const MAX_FILES = 100;
const MAX_TOTAL_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB per file

/**
 * Server Action to create a ZIP archive from generated PDF files
 */
export async function createZipAction(files: PDFFile[]): Promise<CreateZipResponse> {
  try {
    // Validate input
    if (!files || !Array.isArray(files)) {
      return {
        success: false,
        error: 'Invalid input: files array is required',
        status: 400,
      };
    }

    if (files.length === 0) {
      return {
        success: false,
        error: 'No files provided for ZIP creation',
        status: 400,
      };
    }

    if (files.length > MAX_FILES) {
      return {
        success: false,
        error: `Too many files. Maximum ${MAX_FILES} files allowed per ZIP`,
        status: 400,
      };
    }

    // Validate each file entry
    const validationResult = await validateFiles(files);
    if (!validationResult.isValid) {
      return {
        success: false,
        error: validationResult.error,
        status: 400,
      };
    }

    // Ensure output directory exists
    await ensureDirectoryExists(ZIP_OUTPUT_DIR);

    // Generate ZIP filename
    const zipFileName = generateZipFileName(validationResult.validFiles.length);
    const zipOutputPath = path.join(process.cwd(), ZIP_OUTPUT_DIR, zipFileName);

    // Create ZIP archive - pass the validated files directly (expected FileItem[] shape)
    const zipResult = await generateZipArchive(validationResult.validFiles);
    
    // Handle different possible return types from zipGenerator
    let zipBuffer: Buffer;
    
    if (Buffer.isBuffer(zipResult)) {
      zipBuffer = zipResult;
    } else if (zipResult && typeof zipResult === 'object' && 'buffer' in zipResult) {
      // If the function returns an object with a buffer property
      zipBuffer = (zipResult as any).buffer;
    } else if (zipResult && typeof zipResult === 'object' && 'data' in zipResult) {
      // If the function returns an object with a data property
      zipBuffer = (zipResult as any).data;
    } else {
      throw new Error('Invalid response from zip generator');
    }

    // Check if zipBuffer is valid
    if (!zipBuffer || !Buffer.isBuffer(zipBuffer) || zipBuffer.length === 0) {
      throw new Error('Generated ZIP buffer is empty or invalid');
    }

    // Save ZIP to disk
    await fs.writeFile(zipOutputPath, zipBuffer);

    // Verify ZIP was created successfully
    const stats = await fs.stat(zipOutputPath);
    if (stats.size === 0) {
      throw new Error('ZIP file was created but is empty');
    }

    // Return success response with relative path
    const relativeZipPath = path.join(ZIP_OUTPUT_DIR, zipFileName);

    return {
      success: true,
      zipPath: relativeZipPath,
      zipFileName: zipFileName,
      totalFiles: validationResult.validFiles.length,
      status: 200,
    };

  } catch (error) {
    console.error('Error in createZipAction server action:', error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
      status: 500,
    };
  }
}

/**
 * Validate all files exist and are accessible
 */
async function validateFiles(files: PDFFile[]): Promise<ValidationResult> {
  const validFiles: PDFFile[] = [];
  const errors: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    // Validate required fields
    if (!file.name || !file.offerId || !file.file) {
      errors.push(`File at index ${i} is missing required fields (name, offerId, or file)`);
      continue;
    }

    // Sanitize and validate file path
    const filePath = path.join(process.cwd(), file.file);
    
    // Prevent directory traversal attacks
    const normalizedPath = path.normalize(filePath);
    const cwd = process.cwd();
    
    if (!normalizedPath.startsWith(cwd)) {
      errors.push(`Invalid file path detected for ${file.name} (${file.offerId})`);
      continue;
    }

    // Check if file exists
    try {
      const stats = await fs.stat(filePath);
      
      if (!stats.isFile()) {
        errors.push(`Path is not a file: ${file.file} for ${file.name} (${file.offerId})`);
        continue;
      }

      // Check file size
      if (stats.size > MAX_FILE_SIZE) {
        errors.push(`File too large: ${file.file} (${(stats.size / (1024 * 1024)).toFixed(2)}MB) for ${file.name}`);
        continue;
      }

      validFiles.push(file);
    } catch (error) {
      errors.push(`File not found: ${file.file} for ${file.name} (${file.offerId})`);
    }
  }

  if (errors.length > 0) {
    return {
      isValid: false,
      error: `Validation failed for ${errors.length} file(s): ${errors.join('; ')}`,
      validFiles: [],
    };
  }

  // Check total size
  try {
    let totalSize = 0;
    for (const file of validFiles) {
      const stats = await fs.stat(path.join(process.cwd(), file.file));
      totalSize += stats.size;
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      return {
        isValid: false,
        error: `Total files size exceeds ${MAX_TOTAL_SIZE / (1024 * 1024)}MB limit (Current: ${(totalSize / (1024 * 1024)).toFixed(2)}MB)`,
        validFiles: [],
      };
    }
  } catch (error) {
    return {
      isValid: false,
      error: 'Failed to calculate total file size',
      validFiles: [],
    };
  }

  return {
    isValid: true,
    validFiles,
  };
}

/**
 * Generate unique ZIP filename with timestamp
 */
function generateZipFileName(fileCount: number): string {
  const timestamp = Date.now();
  const date = new Date();
  const dateStr = date.toISOString().split('T')[0];
  const randomString = Math.random().toString(36).substring(2, 8);
  
  return `offer_letters_${dateStr}_${fileCount}_files_${timestamp}_${randomString}.zip`;
}

/**
 * Sanitize filename for ZIP entry
 */
function sanitizeFileName(fileName: string): string {
  // Remove path traversal attempts
  const baseName = path.basename(fileName);
  
  // Replace invalid characters
  const sanitized = baseName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_');
  
  // Ensure filename is not too long
  const finalName = sanitized.substring(0, 200);
  
  // Ensure .pdf extension
  if (!finalName.toLowerCase().endsWith('.pdf')) {
    return `${finalName}.pdf`;
  }
  
  return finalName;
}

/**
 * Ensure directory exists, create recursively if not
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

// Export a renamed version for backward compatibility if needed
export const createZip = createZipAction;