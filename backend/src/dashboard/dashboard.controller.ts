import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.MANAGER)
@ApiBearerAuth('JWT-auth')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('teacher')
  @Roles(Role.TEACHER)
  @ApiOperation({ summary: 'Get teacher dashboard', description: 'Retrieve dashboard data for teacher' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved' })
  getTeacherDashboard(@Req() req) {
    return this.dashboardService.getTeacherDashboard(req.user.userId);
  }

  @Get('student')
  @Roles(Role.STUDENT)
  @ApiOperation({ summary: 'Get student dashboard', description: 'Retrieve dashboard data for student' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved' })
  getStudentDashboard(@Req() req) {
    return this.dashboardService.getStudentDashboard(req.user.userId);
  }

  @Get('kpi')
  @ApiOperation({ summary: 'Get KPIs', description: 'Get key performance indicators' })
  @ApiResponse({ status: 200, description: 'KPIs retrieved successfully' })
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

