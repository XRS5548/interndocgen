// app/actions/generateLetters.ts
'use server';

import fs from 'fs/promises';
import path from 'path';
import { generatePDF } from '@/lib/pdfGenerator';

interface Student {
  name: string;
  email: string;
  position: string;
  duration: string;
  doj: string;
  offerId: string;
  location: string;
  hrName: string;
}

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

interface PDFProps {
  data: StudentData;
  templateHtml: string;  // ✅ Add this field
}

interface GeneratedFileInfo {
  name: string;
  offerId: string;
  file: string;
}

interface GenerateLettersResponse {
  success: boolean;
  total?: number;
  files?: GeneratedFileInfo[];
  error?: string;
  status?: number;
  failedItems?: Array<{
    offerId: string;
    name: string;
    error: string;
  }>;
}

const OUTPUT_DIR = 'generated/pdfs';

// Default template HTML (you can also fetch from database)
const DEFAULT_TEMPLATE = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Offer Letter</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; }
        .company { font-size: 24px; font-weight: bold; color: #2c3e50; }
        .title { font-size: 20px; margin: 20px 0; }
        .content { margin: 20px 0; line-height: 1.6; }
        .signature { margin-top: 50px; }
    </style>
</head>
<body>
    <div class="header">
        <div class="company">TechSolutions India Pvt. Ltd.</div>
        <div class="title">Offer Letter</div>
    </div>
    
    <p>Date: {{date}}</p>
    
    <p>Dear {{name}},</p>
    
    <div class="content">
        <p>We are pleased to offer you the position of <strong>{{position}}</strong> at TechSolutions India Pvt. Ltd.</p>
        
        <h3>Internship Details:</h3>
        <ul>
            <li><strong>Offer ID:</strong> {{offerId}}</li>
            <li><strong>Duration:</strong> {{duration}}</li>
            <li><strong>Date of Joining:</strong> {{doj}}</li>
            <li><strong>Location:</strong> {{location}}</li>
        </ul>
        
        <p>Please review the attached terms and conditions.</p>
    </div>
    
    <div class="signature">
        <p>Sincerely,</p>
        <p><strong>{{hrName}}</strong><br>Head of Human Resources</p>
    </div>
</body>
</html>`;

function convertStudentToPDFProps(student: Student, templateHtml?: string): PDFProps {
  return {
    data: {
      name: student.name,
      email: student.email,
      position: student.position,
      duration: student.duration,
      doj: student.doj,
      offerId: student.offerId,
      location: student.location,
      hrName: student.hrName,
    },
    templateHtml: templateHtml || DEFAULT_TEMPLATE,
  };
}

export async function generateLetters(students: Student[], templateHtml?: string): Promise<GenerateLettersResponse> {
  try {
    if (!students || !Array.isArray(students)) {
      return {
        success: false,
        error: 'Invalid input: students array is required',
        status: 400,
      };
    }

    if (students.length === 0) {
      return {
        success: false,
        error: 'No students provided for PDF generation',
        status: 400,
      };
    }

    const validationErrors = validateStudents(students);
    if (validationErrors.length > 0) {
      return {
        success: false,
        error: 'Validation failed for some students',
        status: 400,
        failedItems: validationErrors,
      };
    }

    await ensureDirectoryExists(OUTPUT_DIR);

    const generatedFiles: GeneratedFileInfo[] = [];
    const failedItems: Array<{ offerId: string; name: string; error: string }> = [];

    for (const student of students) {
      try {
        const pdfProps = convertStudentToPDFProps(student, templateHtml);
        const pdfBuffer = await generatePDF(pdfProps);
        
        if (!pdfBuffer || pdfBuffer.length === 0) {
          throw new Error('Generated PDF buffer is empty');
        }

        // Use simple filename format: offerId_name.pdf
        const cleanName = student.name.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
        const fileName = `${student.offerId}_${cleanName}.pdf`;
        const filePath = path.join(process.cwd(), OUTPUT_DIR, fileName);

        await fs.writeFile(filePath, pdfBuffer);

        generatedFiles.push({
          name: student.name,
          offerId: student.offerId,
          file: path.join(OUTPUT_DIR, fileName),
        });

      } catch (error) {
        console.error(`Failed to generate PDF for ${student.name} (${student.offerId}):`, error);
        failedItems.push({
          offerId: student.offerId,
          name: student.name,
          error: error instanceof Error ? error.message : 'Unknown error occurred',
        });
      }
    }

    if (generatedFiles.length === 0) {
      return {
        success: false,
        error: 'Failed to generate any PDF files',
        status: 500,
        failedItems,
      };
    }

    return {
      success: true,
      total: generatedFiles.length,
      files: generatedFiles,
      status: 200,
      ...(failedItems.length > 0 && { failedItems }),
    };

  } catch (error) {
    console.error('Error in generateLetters server action:', error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
      status: 500,
    };
  }
}

function validateStudents(students: Student[]): Array<{ offerId: string; name: string; error: string }> {
  const requiredFields: (keyof Student)[] = [
    'name', 'email', 'position', 'duration', 'doj', 'offerId', 'location', 'hrName'
  ];
  
  const errors: Array<{ offerId: string; name: string; error: string }> = [];

  for (const student of students) {
    const missingFields = requiredFields.filter(field => !student[field] || student[field].toString().trim() === '');
    
    if (missingFields.length > 0) {
      errors.push({
        offerId: student.offerId || 'unknown',
        name: student.name || 'unknown',
        error: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    if (student.email && !isValidEmail(student.email)) {
      errors.push({
        offerId: student.offerId,
        name: student.name,
        error: `Invalid email format: ${student.email}`,
      });
    }

    if (student.doj && !isValidDate(student.doj)) {
      errors.push({
        offerId: student.offerId,
        name: student.name,
        error: `Invalid date format for DOJ: ${student.doj}. Please use YYYY-MM-DD format`,
      });
    }
  }

  return errors;
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidDate(dateString: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  
  const date = new Date(dateString);
  const timestamp = date.getTime();
  if (isNaN(timestamp)) return false;
  
  return date.toISOString().split('T')[0] === dateString;
}

async function ensureDirectoryExists(dirPath: string): Promise<void> {
  const fullPath = path.join(process.cwd(), dirPath);
  
  try {
    await fs.access(fullPath);
  } catch {
    await fs.mkdir(fullPath, { recursive: true });
  }
}