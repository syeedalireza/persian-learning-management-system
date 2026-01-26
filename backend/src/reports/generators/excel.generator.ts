import { Injectable, Logger } from '@nestjs/common';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ExcelGenerator {
  private readonly logger = new Logger(ExcelGenerator.name);

  async generateAttendanceReport(classroomId: string, month: string): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('حضور و غیاب');

    // Add headers
    worksheet.columns = [
      { header: 'نام دانش‌آموز', key: 'name', width: 25 },
      { header: 'کد دانش‌آموزی', key: 'studentCode', width: 15 },
      { header: 'تعداد حضور', key: 'present', width: 12 },
      { header: 'تعداد غیبت', key: 'absent', width: 12 },
      { header: 'درصد حضور', key: 'percentage', width: 12 },
    ];

    // Add sample data
    worksheet.addRow({
      name: 'علی محمدی',
      studentCode: 'S00001',
      present: 20,
      absent: 2,
      percentage: '91%',
    });

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF3B82F6' },
    };

    const buffer = await workbook.xlsx.writeBuffer();
    this.logger.log(`Attendance report generated for classroom: ${classroomId}`);
    
    return Buffer.from(buffer);
  }

  async generateGradeSheet(classroomId: string): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('کارنامه');

    worksheet.columns = [
      { header: 'نام', key: 'name', width: 20 },
      { header: 'ریاضی', key: 'math', width: 10 },
      { header: 'فیزیک', key: 'physics', width: 10 },
      { header: 'شیمی', key: 'chemistry', width: 10 },
      { header: 'میانگین', key: 'average', width: 10 },
    ];

    worksheet.addRow({
      name: 'علی محمدی',
      math: 18,
      physics: 17.5,
      chemistry: 19,
      average: 18.17,
    });

    worksheet.getRow(1).font = { bold: true };
    
    const buffer = await workbook.xlsx.writeBuffer();
    this.logger.log(`Grade sheet generated for classroom: ${classroomId}`);
    
    return Buffer.from(buffer);
  }
}
