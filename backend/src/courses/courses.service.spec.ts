import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CoursesService } from './courses.service';
import { Course } from './entities/course.entity';
import { Enrollment } from './entities/enrollment.entity';
import { NotFoundException } from '@nestjs/common';

describe('CoursesService', () => {
  let service: CoursesService;
  let courseRepository: Repository<Course>;
  let enrollmentRepository: Repository<Enrollment>;

  const mockCourseRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  };

  const mockEnrollmentRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoursesService,
        {
          provide: getRepositoryToken(Course),
          useValue: mockCourseRepository,
        },
        {
          provide: getRepositoryToken(Enrollment),
          useValue: mockEnrollmentRepository,
        },
      ],
    }).compile();

    service = module.get<CoursesService>(CoursesService);
    courseRepository = module.get<Repository<Course>>(getRepositoryToken(Course));
    enrollmentRepository = module.get<Repository<Enrollment>>(
      getRepositoryToken(Enrollment),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of courses', async () => {
      const mockCourses = [
        {
          id: 'course-1',
          title: 'ریاضی پایه',
          description: 'درس ریاضی برای پایه اول',
        },
        {
          id: 'course-2',
          title: 'فیزیک پایه',
          description: 'درس فیزیک برای پایه اول',
        },
      ];

      mockCourseRepository.find.mockResolvedValue(mockCourses);

      const result = await service.findAll();

      expect(result).toEqual(mockCourses);
      expect(courseRepository.find).toHaveBeenCalled();
      expect(result).toHaveLength(2);
    });

    it('should return empty array if no courses', async () => {
      mockCourseRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a course by id', async () => {
      const mockCourse = {
        id: 'course-123',
        title: 'شیمی پایه',
        description: 'درس شیمی',
        lessons: [],
      };

      mockCourseRepository.findOne.mockResolvedValue(mockCourse);

      const result = await service.findOne('course-123');

      expect(result).toEqual(mockCourse);
      expect(courseRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'course-123' },
        relations: ['instructor', 'category', 'sections', 'sections.lessons'],
      });
    });

    it('should return null if course not found', async () => {
      mockCourseRepository.findOne.mockResolvedValue(null);

      const result = await service.findOne('non-existent');
      
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new course', async () => {
      const createCourseDto = {
        title: 'New Course',
        description: 'A new test course',
      };

      const mockUser = {
        userId: 'teacher-uuid',
        roles: ['teacher'],
      };

      const mockCourse = {
        id: 'new-course-id',
        ...createCourseDto,
        createdAt: new Date(),
      };

      mockCourseRepository.create.mockReturnValue(mockCourse);
      mockCourseRepository.save.mockResolvedValue(mockCourse);

      const result = await service.create(createCourseDto, mockUser);

      expect(result).toEqual(mockCourse);
      expect(courseRepository.create).toHaveBeenCalled();
      expect(courseRepository.save).toHaveBeenCalled();
    });
  });

  describe('enroll', () => {
    it('should enroll student in course', async () => {
      const mockUser = {
        userId: 'student-uuid',
        roles: ['student'],
      };

      const mockCourse = {
        id: 'course-uuid',
        title: 'Test Course',
      };

      const mockEnrollment = {
        id: 'enrollment-uuid',
        userId: mockUser.userId,
        courseId: mockCourse.id,
        enrolledAt: new Date(),
      };

      mockCourseRepository.findOne.mockResolvedValue(mockCourse);
      mockEnrollmentRepository.findOne.mockResolvedValue(null); // Not already enrolled
      mockEnrollmentRepository.create.mockReturnValue(mockEnrollment);
      mockEnrollmentRepository.save.mockResolvedValue(mockEnrollment);

      const result = await service.enroll(mockUser, 'course-uuid');

      expect(result).toEqual(mockEnrollment);
      expect(enrollmentRepository.create).toHaveBeenCalled();
      expect(enrollmentRepository.save).toHaveBeenCalled();
    });

    it('should return existing enrollment if already enrolled', async () => {
      const mockUser = {
        userId: 'student-uuid',
      };

      const existingEnrollment = {
        id: 'existing-enrollment',
      };

      mockCourseRepository.findOne.mockResolvedValue({ id: 'course-uuid' });
      mockEnrollmentRepository.findOne.mockResolvedValue(existingEnrollment);

      const result = await service.enroll(mockUser, 'course-uuid');
      
      expect(result).toEqual(existingEnrollment);
    });
  });

  describe('update', () => {
    it('should update course information', async () => {
      const courseId = 'course-update';
      const updateDto = {
        title: 'Updated Title',
        description: 'Updated description',
      };

      mockCourseRepository.findOne.mockResolvedValue({ id: courseId });
      mockCourseRepository.update.mockResolvedValue({ affected: 1 });
      mockCourseRepository.findOne.mockResolvedValue({
        id: courseId,
        ...updateDto,
      });

      const result = await service.update(courseId, updateDto);

      expect(result).toBeDefined();
      expect(courseRepository.update).toHaveBeenCalledWith(courseId, updateDto);
    });
  });

  describe('remove', () => {
    it('should delete a course', async () => {
      const courseId = 'course-delete';

      mockCourseRepository.findOne.mockResolvedValue({ id: courseId });
      mockCourseRepository.delete.mockResolvedValue({ affected: 1 });

      const result = await service.remove(courseId);

      expect(result).toEqual({ affected: 1 });
      expect(courseRepository.delete).toHaveBeenCalledWith(courseId);
    });

    it('should return affected: 1 even if course does not exist', async () => {
      mockCourseRepository.delete.mockResolvedValue({ affected: 1 });

      const result = await service.remove('non-existent');
      
      expect(result).toEqual({ affected: 1 });
    });
  });
});
