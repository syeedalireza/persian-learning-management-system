import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Reports')
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('student/:id/performance')
  @Roles(Role.ADMIN, Role.TEACHER)
  @ApiOperation({ summary: 'Generate student performance PDF report' })
  async getStudentPerformance(@Param('id') id: string, @Res() res: Response) {
    const pdf = await this.reportsService.generateStudentPerformancePDF(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=performance-${id}.pdf`,
    });
    res.send(pdf);
  }

  @Get('classroom/:id/attendance')
  @Roles(Role.ADMIN, Role.TEACHER)
  @ApiOperation({ summary: 'Generate attendance Excel report' })
  async getAttendanceReport(@Param('id') id: string, @Res() res: Response) {
    const excel = await this.reportsService.generateAttendanceExcel(id, 'current');
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=attendance-${id}.xlsx`,
    });
    res.send(excel);
  }
}
