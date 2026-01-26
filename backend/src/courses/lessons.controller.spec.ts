import { Test, TestingModule } from '@nestjs/testing';
import { LessonsController } from './lessons.controller';
import { LessonsService } from './lessons.service';

describe('LessonsController', () => {
  let controller: LessonsController;
  let lessonsService: LessonsService;

  const mockLessonsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    getStats: jest.fn(),
    getSchedules: jest.fn(),
    addSchedule: jest.fn(),
    removeSchedule: jest.fn(),
    duplicate: jest.fn(),
    bulkDelete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LessonsController],
      providers: [
        {
          provide: LessonsService,
          useValue: mockLessonsService,
        },
      ],
    }).compile();

    controller = module.get<LessonsController>(LessonsController);
    lessonsService = module.get<LessonsService>(LessonsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return filtered lessons', async () => {
      const filters = {
        gradeLevelId: 1,
        teacherId: 'teacher-uuid',
      };

      const mockLessons = [
        { id: 'lesson-1', title: 'Math Lesson' },
        { id: 'lesson-2', title: 'Physics Lesson' },
      ];

      mockLessonsService.findAll.mockResolvedValue(mockLessons);

      const result = await controller.findAll(filters as any);

      expect(result).toEqual(mockLessons);
      expect(lessonsService.findAll).toHaveBeenCalledWith(filters);
    });
  });

  describe('getStats', () => {
    it('should return lesson statistics', async () => {
      const mockStats = {
        totalLessons: 50,
        activeTeachers: 25,
        totalSchedules: 200,
      };

      mockLessonsService.getStats.mockResolvedValue(mockStats);

      const result = await controller.getStats();

      expect(result).toEqual(mockStats);
    });
  });

  describe('create', () => {
    it('should create a new lesson', async () => {
      const createDto = {
        subjectId: 'subject-uuid',
        teacherId: 'teacher-uuid',
        classroomId: 'classroom-uuid',
        gradeLevelId: 1,
      };

      const mockLesson = {
        id: 'new-lesson-uuid',
        ...createDto,
      };

      mockLessonsService.create.mockResolvedValue(mockLesson);

      const result = await controller.create(createDto as any);

      expect(result).toEqual(mockLesson);
      expect(lessonsService.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('duplicate', () => {
    it('should duplicate a lesson', async () => {
      const lessonId = 'lesson-to-duplicate';
      const data = {
        gradeLevelId: 2,
        teacherId: 'new-teacher',
      };

      const mockDuplicated = {
        id: 'duplicated-lesson',
        title: 'Copy of original',
      };

      mockLessonsService.duplicate.mockResolvedValue(mockDuplicated);

      const result = await controller.duplicate(lessonId, data);

      expect(result).toEqual(mockDuplicated);
      expect(lessonsService.duplicate).toHaveBeenCalledWith(lessonId, data);
    });
  });
});
