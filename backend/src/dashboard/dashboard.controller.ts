import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.MANAGER)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('teacher')
  @Roles(Role.TEACHER)
  getTeacherDashboard(@Req() req) {
    return this.dashboardService.getTeacherDashboard(req.user.userId);
  }

  @Get('student')
  @Roles(Role.STUDENT)
  getStudentDashboard(@Req() req) {
    return this.dashboardService.getStudentDashboard(req.user.userId);
  }

  @Get('kpi')
  getKPIs() {
    return this.dashboardService.getKPIs();
  }

  @Get('live-schedule')
  getLiveSchedule() {
    return this.dashboardService.getLiveSchedule();
  }

  @Get('operations')
  getOperations() {
    return this.dashboardService.getOperations();
  }

  @Get('academic')
  getAcademicMonitoring() {
    return this.dashboardService.getAcademicMonitoring();
  }

  @Get('financial')
  getFinancials() {
    return this.dashboardService.getFinancials();
  }
}

