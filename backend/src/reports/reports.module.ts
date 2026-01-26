import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { PdfGenerator } from './generators/pdf.generator';
import { ExcelGenerator } from './generators/excel.generator';

@Module({
  controllers: [ReportsController],
  providers: [ReportsService, PdfGenerator, ExcelGenerator],
  exports: [ReportsService],
})
export class ReportsModule {}
