import { Injectable, Logger } from '@nestjs/common';
import puppeteer from 'puppeteer';

@Injectable()
export class PdfGenerator {
  private readonly logger = new Logger(PdfGenerator.name);

  async generateStudentPerformance(studentId: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      
      const html = `
        <!DOCTYPE html>
        <html dir="rtl" lang="fa">
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Tahoma, Arial; }
            h1 { color: #3B82F6; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
          </style>
        </head>
        <body>
          <h1>گزارش عملکرد دانش‌آموز</h1>
          <p>شناسه: ${studentId}</p>
          <table>
            <tr><th>درس</th><th>نمره</th><th>رتبه</th></tr>
            <tr><td>ریاضی</td><td>18</td><td>5</td></tr>
          </table>
        </body>
        </html>
      `;

      await page.setContent(html, { waitUntil: 'networkidle0' });
      const pdf = await page.pdf({ format: 'A4', printBackground: true });

      this.logger.log(`PDF generated for student: ${studentId}`);
      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
