import { Test, TestingModule } from '@nestjs/testing';
import { LessonsService } from './lessons.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Lesson, LessonType } from './entities/lesson.entity';
import { Section } from './entities/section.entity';
import { GradeLevel } from '../school/entities/grade-level.entity';
import { Classroom } from '../school/entities/classroom.entity';
import { Schedule } from '../school/entities/schedule.entity';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LessonFiltersDto } from './dto/lesson-filters.dto';

describe('LessonsService', () => {
  let service: LessonsService;
  let lessonsRepository: Repository<Lesson>;
  let gradeLevelsRepository: Repository<GradeLevel>;
  let classroomsRepository: Repository<Classroom>;
  let schedulesRepository: Repository<Schedule>;
  let usersRepository: Repository<User>;

  // Helper to create mock query builder
  const createMockQueryBuilder = (): any => {
    const qb: any = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
      getOne: jest.fn(),
      getRawOne: jest.fn(),
      delete: jest.fn().mockReturnThis(),
      execute: jest.fn(),
    };
    return qb;
  };

  // Sample test data
  const mockLesson: Partial<Lesson> = {
    id: 'lesson-1',
    title: 'ریاضی پایه دهم - فصل اول',
    description: 'آموزش مجموعه‌ها و توابع',
    type: LessonType.VIDEO,
    durationMinutes: 45,
    isFreePreview: false,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  };

  const mockGradeLevel: Partial<GradeLevel> = {
    id: 1,
    name: 'دهم',
    persianName: 'دهم',
  };

  const mockTeacher: Partial<User> = {
    id: 'teacher-1',
    firstName: 'احمد',
    lastName: 'کریمی',
    nationalCode: '1111111111',
  };

  const mockClassroom: Partial<Classroom> = {
    id: 'class-1',
    name: 'دهم-الف',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LessonsService,
        {
          provide: getRepositoryToken(Lesson),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            count: jest.fn(),
            remove: jest.fn(),
            delete: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Section),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(GradeLevel),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Classroom),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Schedule),
          useValue: {
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<LessonsService>(LessonsService);
    lessonsRepository = module.get<Repository<Lesson>>(getRepositoryToken(Lesson));
    gradeLevelsRepository = module.get<Repository<GradeLevel>>(getRepositoryToken(GradeLevel));
    classroomsRepository = module.get<Repository<Classroom>>(getRepositoryToken(Classroom));
    schedulesRepository = module.get<Repository<Schedule>>(getRepositoryToken(Schedule));
    usersRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of lessons with filters applied', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getMany.mockResolvedValue([mockLesson]);
      jest.spyOn(lessonsRepository, 'createQueryBuilder').mockReturnValue(mockQb);

      const filters: LessonFiltersDto = {};
      const result = await service.findAll(filters);

      expect(result).toEqual([mockLesson]);
      expect(lessonsRepository.createQueryBuilder).toHaveBeenCalledWith('lesson');
    });

    it('should filter by search term', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getMany.mockResolvedValue([mockLesson]);
      jest.spyOn(lessonsRepository, 'createQueryBuilder').mockReturnValue(mockQb);

      const filters: LessonFiltersDto = { search: 'ریاضی' };
      await service.findAll(filters);

      expect(mockQb.andWhere).toHaveBeenCalledWith('lesson.title LIKE :search', { search: '%ریاضی%' });
    });

    it('should filter by lesson type', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getMany.mockResolvedValue([]);
      jest.spyOn(lessonsRepository, 'createQueryBuilder').mockReturnValue(mockQb);

      const filters: LessonFiltersDto = { type: LessonType.VIDEO };
      await service.findAll(filters);

      expect(mockQb.andWhere).toHaveBeenCalledWith('lesson.type = :type', { type: LessonType.VIDEO });
    });

    it('should filter by teacher ID', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getMany.mockResolvedValue([]);
      jest.spyOn(lessonsRepository, 'createQueryBuilder').mockReturnValue(mockQb);

      const filters: LessonFiltersDto = { teacherId: 'teacher-1' };
      await service.findAll(filters);

      expect(mockQb.andWhere).toHaveBeenCalledWith('lesson.teacherId = :teacherId', { teacherId: 'teacher-1' });
    });

    it('should apply custom sorting', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getMany.mockResolvedValue([]);
      jest.spyOn(lessonsRepository, 'createQueryBuilder').mockReturnValue(mockQb);

      const filters: LessonFiltersDto = { sortBy: 'title', sortOrder: 'ASC' };
      await service.findAll(filters);

      expect(mockQb.orderBy).toHaveBeenCalledWith('lesson.title', 'ASC');
    });
  });

  describe('findOne', () => {
    it('should return a lesson by ID', async () => {
      jest.spyOn(lessonsRepository, 'findOne').mockResolvedValue(mockLesson as Lesson);

      const result = await service.findOne('lesson-1');

      expect(result).toEqual(mockLesson);
      expect(lessonsRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'lesson-1' },
        relations: ['gradeLevel', 'teacher', 'classroom', 'section'],
      });
    });

    it('should throw NotFoundException when lesson not found', async () => {
      jest.spyOn(lessonsRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(NotFoundException);
      await expect(service.findOne('nonexistent-id')).rejects.toThrow('درس یافت نشد');
    });
  });

  describe('create', () => {
    const createLessonDto: CreateLessonDto = {
      title: 'فیزیک یازدهم - حرکت',
      description: 'مفاهیم پایه حرکت',
      gradeLevelId: 1,
      teacherId: 'teacher-1',
      classroomId: 'class-1',
    };

    it('should create a new lesson successfully', async () => {
      jest.spyOn(lessonsRepository, 'create').mockReturnValue(mockLesson as Lesson);
      jest.spyOn(lessonsRepository, 'save').mockResolvedValue(mockLesson as Lesson);
      jest.spyOn(gradeLevelsRepository, 'findOne').mockResolvedValue(mockGradeLevel as GradeLevel);
      jest.spyOn(usersRepository, 'findOne').mockResolvedValue(mockTeacher as User);
      jest.spyOn(classroomsRepository, 'findOne').mockResolvedValue(mockClassroom as Classroom);

      const result = await service.create(createLessonDto);

      expect(result).toEqual(mockLesson);
      expect(lessonsRepository.save).toHaveBeenCalled();
    });

    it('should create lesson with default values', async () => {
      const createSpy = jest.spyOn(lessonsRepository, 'create').mockReturnValue(mockLesson as Lesson);
      jest.spyOn(lessonsRepository, 'save').mockResolvedValue(mockLesson as Lesson);

      await service.create({ title: 'Test', description: 'Test Desc' });

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: LessonType.VIDEO,
          durationMinutes: 0,
          isFreePreview: false,
        }),
      );
    });

    it('should handle lesson creation without optional relations', async () => {
      jest.spyOn(lessonsRepository, 'create').mockReturnValue(mockLesson as Lesson);
      jest.spyOn(lessonsRepository, 'save').mockResolvedValue(mockLesson as Lesson);

      const result = await service.create({ title: 'Simple Lesson', description: 'No relations' });

      expect(result).toBeDefined();
      expect(lessonsRepository.save).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const updateLessonDto: UpdateLessonDto = {
      title: 'عنوان بروزرسانی شده',
      description: 'توضیحات جدید',
    };

    it('should update lesson successfully', async () => {
      const updatedLesson = { ...mockLesson, ...updateLessonDto };
      jest.spyOn(service, 'findOne').mockResolvedValue(mockLesson as Lesson);
      jest.spyOn(lessonsRepository, 'save').mockResolvedValue(updatedLesson as Lesson);

      const result = await service.update('lesson-1', updateLessonDto);

      expect(result.title).toBe(updateLessonDto.title);
      expect(lessonsRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if lesson does not exist', async () => {
      jest.spyOn(service, 'findOne').mockRejectedValue(new NotFoundException());

      await expect(service.update('nonexistent-id', updateLessonDto)).rejects.toThrow(NotFoundException);
    });

    it('should update relations when provided', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockLesson as Lesson);
      jest.spyOn(gradeLevelsRepository, 'findOne').mockResolvedValue(mockGradeLevel as GradeLevel);
      jest.spyOn(lessonsRepository, 'save').mockResolvedValue(mockLesson as Lesson);

      await service.update('lesson-1', { gradeLevelId: 1 });

      expect(gradeLevelsRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
    });
  });

  describe('remove', () => {
    it('should remove a lesson successfully', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockLesson as Lesson);
      jest.spyOn(lessonsRepository, 'remove').mockResolvedValue(mockLesson as Lesson);

      const result = await service.remove('lesson-1');

      expect(lessonsRepository.remove).toHaveBeenCalledWith(mockLesson);
      expect(result).toEqual(mockLesson);
    });

    it('should throw NotFoundException if lesson does not exist', async () => {
      jest.spyOn(service, 'findOne').mockRejectedValue(new NotFoundException());

      await expect(service.remove('nonexistent-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('duplicate', () => {
    it('should duplicate a lesson with same properties', async () => {
      const duplicatedLesson = { ...mockLesson, title: `کپی از: ${mockLesson.title}` };
      jest.spyOn(service, 'findOne').mockResolvedValue(mockLesson as Lesson);
      jest.spyOn(lessonsRepository, 'create').mockReturnValue(duplicatedLesson as Lesson);
      jest.spyOn(lessonsRepository, 'save').mockResolvedValue(duplicatedLesson as Lesson);

      const result = await service.duplicate('lesson-1', {});

      expect(result.title).toContain('کپی از:');
      expect(lessonsRepository.save).toHaveBeenCalled();
    });

    it('should duplicate lesson with new gradeLevel', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockLesson as Lesson);
      jest.spyOn(gradeLevelsRepository, 'findOne').mockResolvedValue(mockGradeLevel as GradeLevel);
      jest.spyOn(lessonsRepository, 'create').mockReturnValue(mockLesson as Lesson);
      jest.spyOn(lessonsRepository, 'save').mockResolvedValue(mockLesson as Lesson);

      await service.duplicate('lesson-1', { gradeLevelId: 2 });

      expect(gradeLevelsRepository.findOne).toHaveBeenCalledWith({ where: { id: 2 } });
    });
  });

  describe('bulkDelete', () => {
    it('should delete multiple lessons at once', async () => {
      const ids = ['lesson-1', 'lesson-2', 'lesson-3'];
      jest.spyOn(lessonsRepository, 'delete').mockResolvedValue({ affected: 3, raw: {} });

      await service.bulkDelete(ids);

      expect(lessonsRepository.delete).toHaveBeenCalled();
    });
  });

  describe('getStats', () => {
    it('should return lesson statistics', async () => {
      jest.spyOn(lessonsRepository, 'count')
        .mockResolvedValueOnce(100) // total
        .mockResolvedValueOnce(60)  // video
        .mockResolvedValueOnce(30)  // quiz
        .mockResolvedValueOnce(10)  // article
        .mockResolvedValueOnce(20); // free

      const mockQb = createMockQueryBuilder();
      mockQb.getRawOne.mockResolvedValueOnce({ total: '300' }); // total duration
      mockQb.getRawOne.mockResolvedValueOnce({ count: '5' });  // teachers
      mockQb.getRawOne.mockResolvedValueOnce({ count: '3' });  // grade levels

      jest.spyOn(lessonsRepository, 'createQueryBuilder').mockReturnValue(mockQb);

      const stats = await service.getStats();

      expect(stats.totalLessons).toBe(100);
      expect(stats.videoCount).toBe(60);
      expect(stats.quizCount).toBe(30);
      expect(stats.totalDurationMinutes).toBe(300);
      expect(stats.totalDurationHours).toBe(5); // 300/60 rounded
    });
  });

  describe('getSchedules', () => {
    it('should return schedules for a lesson', async () => {
      const mockSchedules = [
        { id: 'schedule-1', dayOfWeek: 'SATURDAY', startTime: '08:00' },
      ];
      jest.spyOn(schedulesRepository, 'find').mockResolvedValue(mockSchedules as Schedule[]);

      const result = await service.getSchedules('lesson-1');

      expect(result).toEqual(mockSchedules);
      expect(schedulesRepository.find).toHaveBeenCalledWith({
        where: { lesson: { id: 'lesson-1' } },
        order: { dayOfWeek: 'ASC', startTime: 'ASC' },
      });
    });
  });

  describe('addSchedule', () => {
    it('should add a new schedule to a lesson', async () => {
      const scheduleData = {
        dayOfWeek: 'SATURDAY',
        startTime: '10:00',
        endTime: '11:00',
      };

      const lessonWithRelations = {
        ...mockLesson,
        teacher: mockTeacher,
        classroom: mockClassroom,
      };

      jest.spyOn(service, 'findOne').mockResolvedValue(lessonWithRelations as Lesson);
      jest.spyOn(schedulesRepository, 'create').mockReturnValue({} as Schedule);
      jest.spyOn(schedulesRepository, 'save').mockResolvedValue({} as Schedule);

      await service.addSchedule('lesson-1', scheduleData);

      expect(schedulesRepository.create).toHaveBeenCalled();
      expect(schedulesRepository.save).toHaveBeenCalled();
    });
  });

  describe('removeSchedule', () => {
    it('should remove a schedule', async () => {
      jest.spyOn(schedulesRepository, 'delete').mockResolvedValue({ affected: 1, raw: {} });

      await service.removeSchedule('schedule-1');

      expect(schedulesRepository.delete).toHaveBeenCalledWith('schedule-1');
    });
  });
});
