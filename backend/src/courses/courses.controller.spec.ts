import { Test, TestingModule } from '@nestjs/testing';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { Role } from '../common/enums/role.enum';

describe('CoursesController', () => {
  let controller: CoursesController;
  let coursesService: CoursesService;

  const mockCoursesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    enroll: jest.fn(),
    getProgress: jest.fn(),
    findAllByInstructor: jest.fn(),
    findMyCourses: jest.fn(),
    getInstructorStats: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CoursesController],
      providers: [
        {
          provide: CoursesService,
          useValue: mockCoursesService,
        },
      ],
    }).compile();

    controller = module.get<CoursesController>(CoursesController);
    coursesService = module.get<CoursesService>(CoursesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all courses', async () => {
      const mockCourses = [
        { id: '1', title: 'Course 1' },
        { id: '2', title: 'Course 2' },
      ];

      mockCoursesService.findAll.mockResolvedValue(mockCourses);

      const result = await controller.findAll();

      expect(result).toEqual(mockCourses);
      expect(coursesService.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single course', async () => {
      const mockCourse = {
        id: 'course-123',
        title: 'Test Course',
        description: 'Description',
      };

      mockCoursesService.findOne.mockResolvedValue(mockCourse);

      const result = await controller.findOne('course-123');

      expect(result).toEqual(mockCourse);
      expect(coursesService.findOne).toHaveBeenCalledWith('course-123');
    });
  });

  describe('create', () => {
    it('should create a new course', async () => {
      const createDto = {
        title: 'New Course',
        description: 'New Description',
      };

      const mockUser = {
        userId: 'teacher-123',
        roles: [Role.TEACHER],
      };

      const mockCreated = {
        id: 'new-course',
        ...createDto,
      };

      mockCoursesService.create.mockResolvedValue(mockCreated);

      const req = { user: mockUser };
      const result = await controller.create(req, createDto);

      expect(result).toEqual(mockCreated);
      expect(coursesService.create).toHaveBeenCalledWith(createDto, mockUser);
    });
  });

  describe('enroll', () => {
    it('should enroll student in course', async () => {
      const mockUser = {
        userId: 'student-123',
      };

      const mockEnrollment = {
        message: 'Enrolled successfully',
        enrollment: { id: 'enrollment-id' },
      };

      mockCoursesService.enroll.mockResolvedValue(mockEnrollment);

      const req = { user: mockUser };
      const result = await controller.enroll(req, 'course-123');

      expect(result).toEqual(mockEnrollment);
      expect(coursesService.enroll).toHaveBeenCalledWith(mockUser, 'course-123');
    });
  });

  describe('findMyCourses', () => {
    it('should return teacher courses when user is teacher', async () => {
      const mockUser = {
        userId: 'teacher-123',
        roles: [Role.TEACHER],
      };

      const mockCourses = [{ id: '1', title: 'My Course' }];
      mockCoursesService.findAllByInstructor.mockResolvedValue(mockCourses);

      const req = { user: mockUser };
      const result = await controller.findMyCourses(req);

      expect(result).toEqual(mockCourses);
      expect(coursesService.findAllByInstructor).toHaveBeenCalledWith(mockUser);
    });

    it('should return enrolled courses when user is student', async () => {
      const mockUser = {
        userId: 'student-123',
        roles: [Role.STUDENT],
      };

      const mockCourses = [{ id: '1', title: 'Enrolled Course' }];
      mockCoursesService.findMyCourses.mockResolvedValue(mockCourses);

      const req = { user: mockUser };
      const result = await controller.findMyCourses(req);

      expect(result).toEqual(mockCourses);
      expect(coursesService.findMyCourses).toHaveBeenCalledWith(mockUser);
    });
  });
});
