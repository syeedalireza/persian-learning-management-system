import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeachersService } from './teachers.service';
import { User } from './entities/user.entity';
import { TeacherProfile } from './entities/teacher-profile.entity';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';

describe('TeachersService', () => {
  let service: TeachersService;
  let userRepository: Repository<User>;
  let teacherProfileRepository: Repository<TeacherProfile>;

  const mockUserRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  };

  const mockTeacherProfileRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeachersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(TeacherProfile),
          useValue: mockTeacherProfileRepository,
        },
      ],
    }).compile();

    service = module.get<TeachersService>(TeachersService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    teacherProfileRepository = module.get<Repository<TeacherProfile>>(
      getRepositoryToken(TeacherProfile),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of teachers', async () => {
      const mockTeachers = [
        {
          id: '1',
          email: 'teacher1@school.edu',
          roles: [Role.TEACHER],
          teacherProfile: {
            firstName: 'علی',
            lastName: 'محمدی',
            personnelCode: 'T0001',
          },
        },
        {
          id: '2',
          email: 'teacher2@school.edu',
          roles: [Role.TEACHER],
          teacherProfile: {
            firstName: 'رضا',
            lastName: 'احمدی',
            personnelCode: 'T0002',
          },
        },
      ];

      mockUserRepository.find.mockResolvedValue(mockTeachers);

      const result = await service.findAll();

      expect(result).toEqual(mockTeachers);
      expect(userRepository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a teacher by id', async () => {
      const mockTeacher = {
        id: 'uuid-123',
        email: 'teacher@test.com',
        roles: [Role.TEACHER],
        teacherProfile: {
          firstName: 'Test',
          lastName: 'Teacher',
        },
      };

      mockUserRepository.findOne.mockResolvedValue(mockTeacher);

      const result = await service.findOne('uuid-123');

      expect(result).toEqual(mockTeacher);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
        relations: ['teacherProfile'],
      });
    });

    it('should throw NotFoundException if teacher not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a new teacher', async () => {
      const createTeacherDto = {
        nationalCode: '1234567890',
        firstName: 'علی',
        lastName: 'رضایی',
        personnelCode: 'T0100',
        degree: 'کارشناسی ارشد',
        specialization: 'ریاضیات',
        email: 'newteacher@school.edu',
        password: '123456',
      };

      const mockUser = {
        id: 'new-uuid',
        nationalCode: createTeacherDto.nationalCode,
        email: createTeacherDto.email,
        roles: [Role.TEACHER],
        isActive: true,
      };

      const mockProfile = {
        id: 'profile-uuid',
        firstName: createTeacherDto.firstName,
        lastName: createTeacherDto.lastName,
        personnelCode: createTeacherDto.personnelCode,
        user: mockUser,
      };

      mockUserRepository.findOne
        .mockResolvedValueOnce(null) // No existing user by email
        .mockResolvedValueOnce(null) // No existing user by nationalCode
        .mockResolvedValueOnce({ ...mockUser, teacherProfile: mockProfile }); // Return after creation
      
      mockUserRepository.create.mockReturnValue(mockUser);
      mockUserRepository.save.mockResolvedValue(mockUser);
      mockTeacherProfileRepository.create.mockReturnValue(mockProfile);
      mockTeacherProfileRepository.save.mockResolvedValue(mockProfile);

      const result = await service.create(createTeacherDto);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('teacherProfile');
      expect(userRepository.create).toHaveBeenCalled();
      expect(teacherProfileRepository.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if email already exists', async () => {
      const createTeacherDto = {
        nationalCode: '1234567890',
        email: 'existing@school.edu',
        firstName: 'Test',
        lastName: 'User',
        personnelCode: 'T0200',
      };

      mockUserRepository.findOne.mockResolvedValue({ id: 'existing-user' });

      await expect(service.create(createTeacherDto as any)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('getStatistics', () => {
    it('should return teacher statistics', async () => {
      const mockStats = {
        totalTeachers: 30,
        activeTeachers: 28,
        inactiveTeachers: 2,
        degreeGroups: {
          'کارشناسی': 10,
          'کارشناسی ارشد': 15,
          'دکتری': 5,
        },
      };

      mockUserRepository.count.mockResolvedValue(30);
      mockUserRepository.find.mockResolvedValue([
        { id: '1', isActive: true },
        { id: '2', isActive: true },
      ]);

      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([
          { degree: 'کارشناسی', count: '10' },
          { degree: 'کارشناسی ارشد', count: '15' },
          { degree: 'دکتری', count: '5' },
        ]),
      };

      mockTeacherProfileRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.getStatistics();

      expect(result).toHaveProperty('totalTeachers');
      expect(result).toHaveProperty('degreeGroups');
    });
  });

  describe('update', () => {
    it('should update teacher information', async () => {
      const teacherId = 'uuid-123';
      const updateDto = {
        firstName: 'Updated',
        lastName: 'Name',
        degree: 'دکتری',
      };

      const mockTeacher = {
        id: teacherId,
        roles: [Role.TEACHER],
        teacherProfile: {
          id: 'profile-123',
          firstName: 'Old',
          lastName: 'Name',
        },
      };

      const mockUpdated = {
        ...mockTeacher,
        teacherProfile: {
          ...mockTeacher.teacherProfile,
          ...updateDto,
        },
      };

      mockUserRepository.findOne
        .mockResolvedValueOnce(mockTeacher)
        .mockResolvedValueOnce(mockUpdated);
      mockTeacherProfileRepository.save.mockResolvedValue(mockUpdated.teacherProfile);

      const result = await service.update(teacherId, updateDto);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('teacherProfile');
      expect(teacherProfileRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if teacher not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.update('non-existent', {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should soft delete teacher (mark as inactive)', async () => {
      const teacherId = 'uuid-delete';
      const mockTeacher = {
        id: teacherId,
        isActive: true,
      };

      mockUserRepository.findOne.mockResolvedValue(mockTeacher);
      mockUserRepository.save.mockResolvedValue({ ...mockTeacher, isActive: false });

      const result = await service.remove(teacherId);

      expect(result.message).toContain('غیرفعال');
      expect(userRepository.save).toHaveBeenCalledWith({
        ...mockTeacher,
        isActive: false,
      });
    });
  });
});
