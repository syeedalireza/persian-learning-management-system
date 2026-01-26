import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

describe('DashboardController', () => {
  let controller: DashboardController;
  let dashboardService: DashboardService;

  const mockDashboardService = {
    getTeacherDashboard: jest.fn(),
    getStudentDashboard: jest.fn(),
    getKPIs: jest.fn(),
    getLiveSchedule: jest.fn(),
    getOperations: jest.fn(),
    getAcademicMonitoring: jest.fn(),
    getFinancials: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        {
          provide: DashboardService,
          useValue: mockDashboardService,
        },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
    dashboardService = module.get<DashboardService>(DashboardService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getKPIs', () => {
    it('should return KPI metrics', async () => {
      const mockKPIs = {
        totalStudents: 300,
        totalTeachers: 30,
        totalCourses: 50,
        activeEnrollments: 450,
      };

      mockDashboardService.getKPIs.mockResolvedValue(mockKPIs);

      const result = await controller.getKPIs();

      expect(result).toEqual(mockKPIs);
      expect(dashboardService.getKPIs).toHaveBeenCalled();
    });
  });

  describe('getTeacherDashboard', () => {
    it('should return teacher dashboard data', async () => {
      const userId = 'teacher-uuid';
      const mockData = {
        courses: 5,
        students: 120,
        upcomingClasses: [],
      };

      mockDashboardService.getTeacherDashboard.mockResolvedValue(mockData);

      const req = { user: { userId } };
      const result = await controller.getTeacherDashboard(req);

      expect(result).toEqual(mockData);
      expect(dashboardService.getTeacherDashboard).toHaveBeenCalledWith(userId);
    });
  });

  describe('getStudentDashboard', () => {
    it('should return student dashboard data', async () => {
      const userId = 'student-uuid';
      const mockData = {
        enrolledCourses: 6,
        grades: [],
        assignments: [],
      };

      mockDashboardService.getStudentDashboard.mockResolvedValue(mockData);

      const req = { user: { userId } };
      const result = await controller.getStudentDashboard(req);

      expect(result).toEqual(mockData);
      expect(dashboardService.getStudentDashboard).toHaveBeenCalledWith(userId);
    });
  });
});
