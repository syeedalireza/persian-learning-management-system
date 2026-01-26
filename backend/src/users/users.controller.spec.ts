import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { Role } from '../common/enums/role.enum';
import { BadRequestException } from '@nestjs/common';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: UsersService;

  const mockUsersService = {
    create: jest.fn(),
    createStudent: jest.fn(),
    importStudents: jest.fn(),
    assignStudentsToClass: jest.fn(),
    findAllStudents: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    getProfileWithActivity: jest.fn(),
    updateProfile: jest.fn(),
    changePassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createUserDto = {
        nationalCode: '1234567890',
        email: 'user@test.com',
        password: '123456',
        roles: [Role.STUDENT],
      };

      const mockUser = {
        id: 'uuid-123',
        ...createUserDto,
        isActive: true,
        createdAt: new Date(),
      };

      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await controller.create(createUserDto as any);

      expect(result).toEqual(mockUser);
      expect(usersService.create).toHaveBeenCalledWith(createUserDto);
    });
  });

  describe('createStudent', () => {
    it('should create a new student with profile', async () => {
      const createStudentDto = {
        nationalCode: '9876543210',
        email: 'student@test.com',
        password: '123456',
        firstName: 'علی',
        lastName: 'محمدی',
        studentCode: 'S00001',
        fatherName: 'حسن',
        field: 'ریاضی',
      };

      const mockStudent = {
        id: 'uuid-456',
        email: createStudentDto.email,
        roles: [Role.STUDENT],
        studentProfile: {
          firstName: createStudentDto.firstName,
          lastName: createStudentDto.lastName,
          studentCode: createStudentDto.studentCode,
        },
      };

      mockUsersService.createStudent.mockResolvedValue(mockStudent);

      const result = await controller.createStudent(createStudentDto as any);

      expect(result).toEqual(mockStudent);
      expect(usersService.createStudent).toHaveBeenCalledWith(createStudentDto);
    });
  });

  describe('findAllStudents', () => {
    it('should return paginated students list', async () => {
      const mockStudents = {
        data: [
          { id: '1', email: 'student1@test.com' },
          { id: '2', email: 'student2@test.com' },
        ],
        total: 2,
        page: 1,
        limit: 10,
      };

      mockUsersService.findAllStudents.mockResolvedValue(mockStudents);

      const result = await controller.findAllStudents(1, 10);

      expect(result).toEqual(mockStudents);
      expect(usersService.findAllStudents).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: undefined,
        classroomId: undefined,
        gradeLevelId: undefined,
      });
    });

    it('should apply filters when provided', async () => {
      const mockStudents = {
        data: [],
        total: 0,
        page: 1,
        limit: 10,
      };

      mockUsersService.findAllStudents.mockResolvedValue(mockStudents);

      await controller.findAllStudents(1, 10, 'علی', 'classroom-1', 'grade-1');

      expect(usersService.findAllStudents).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: 'علی',
        classroomId: 'classroom-1',
        gradeLevelId: 'grade-1',
      });
    });
  });

  describe('getMyProfile', () => {
    it('should return current user profile with activity', async () => {
      const userId = 'uuid-789';
      const mockProfile = {
        id: userId,
        email: 'user@test.com',
        firstName: 'Test',
        lastName: 'User',
        recentActivity: [],
      };

      mockUsersService.getProfileWithActivity.mockResolvedValue(mockProfile);

      const req = { user: { userId } };
      const result = await controller.getMyProfile(req);

      expect(result).toEqual(mockProfile);
      expect(usersService.getProfileWithActivity).toHaveBeenCalledWith(userId);
    });
  });

  describe('updateMyProfile', () => {
    it('should update user profile', async () => {
      const userId = 'uuid-101';
      const updateProfileDto = {
        firstName: 'علیرضا',
        lastName: 'امین‌زاده',
        phone: '09123456789',
      };

      const mockUpdated = {
        id: userId,
        ...updateProfileDto,
      };

      mockUsersService.updateProfile.mockResolvedValue(mockUpdated);

      const req = { user: { userId } };
      const result = await controller.updateMyProfile(req, updateProfileDto);

      expect(result).toEqual(mockUpdated);
      expect(usersService.updateProfile).toHaveBeenCalledWith(userId, updateProfileDto);
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const userId = 'uuid-202';
      const changePasswordDto = {
        currentPassword: 'oldpass123',
        newPassword: 'newpass456',
        confirmPassword: 'newpass456',
      };

      mockUsersService.changePassword.mockResolvedValue({
        message: 'Password changed successfully',
      });

      const req = { user: { userId } };
      const result = await controller.changePassword(req, changePasswordDto);

      expect(result.message).toContain('successfully');
      expect(usersService.changePassword).toHaveBeenCalledWith(userId, changePasswordDto);
    });

    it('should throw error if passwords do not match', async () => {
      const userId = 'uuid-303';
      const changePasswordDto = {
        currentPassword: 'oldpass123',
        newPassword: 'newpass456',
        confirmPassword: 'different789',
      };

      mockUsersService.changePassword.mockRejectedValue(
        new BadRequestException('Passwords do not match'),
      );

      const req = { user: { userId } };

      await expect(controller.changePassword(req, changePasswordDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
