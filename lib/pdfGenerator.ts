import puppeteer from "puppeteer";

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
  templateHtml: string;
  outputPath?: string;
}

export async function generatePDF({ data, templateHtml, outputPath }: PDFProps): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    
    let html = templateHtml;
    
    // Replace placeholders
    const placeholders = {
      name: data.name,
      email: data.email,
      position: data.position,
      duration: data.duration,
      doj: data.doj,
      offerId: data.offerId,
      location: data.location,
      hrName: data.hrName,
      date: new Date().toLocaleDateString(),
    };
    
    Object.entries(placeholders).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{${key}}}`, "g"), value);
    });
    
    await page.setContent(html, {
      waitUntil: "load",
    });
    
    const pdfOptions: any = {
      format: "A4",
      printBackground: true,
      margin: {
        top: "20px",
        bottom: "20px",
        left: "20px",
        right: "20px",
      },
    };
    
    if (outputPath) {
      pdfOptions.path = outputPath;
    }
    
    const pdf = await page.pdf(pdfOptions);
    return Buffer.from(pdf);
  } catch (error) {
    console.error("PDF Error:", error);
    throw error;
  } finally {
    await browser.close();
  }
}