import { Injectable, Logger } from '@nestjs/common';
import { PdfGenerator } from './generators/pdf.generator';
import { ExcelGenerator } from './generators/excel.generator';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private pdfGenerator: PdfGenerator,
    private excelGenerator: ExcelGenerator,
  ) {}

  async generateStudentPerformancePDF(studentId: string): Promise<Buffer> {
    this.logger.log(`Generating performance PDF for student: ${studentId}`);
    // TODO: Fetch student data and generate report
    return this.pdfGenerator.generateStudentPerformance(studentId);
  }

  async generateAttendanceExcel(classroomId: string, month: string): Promise<Buffer> {
    this.logger.log(`Generating attendance Excel for classroom: ${classroomId}`);
    return this.excelGenerator.generateAttendanceReport(classroomId, month);
  }

  async generateGradeSheet(classroomId: string): Promise<Buffer> {
    this.logger.log(`Generating grade sheet for classroom: ${classroomId}`);
    return this.excelGenerator.generateGradeSheet(classroomId);
  }
}
