import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

describe('UsersService', () => {
  let service: UsersService;
  let repository: Repository<User>;
  let configService: ConfigService;

  // Mock query builder - this is needed for complex queries
  const createMockQueryBuilder = (): any => {
    const qb: any = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
      getMany: jest.fn(),
      getManyAndCount: jest.fn(),
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      execute: jest.fn(),
    };
    return qb;
  };

  // Realistic test data
  const mockUser: Partial<User> = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    nationalCode: '0123456789',
    email: 'student@test.com',
    firstName: 'محمد',
    lastName: 'رضایی',
    passwordHash: '$2b$10$abcdefghijklmnopqrstuvwxyz', // Mock bcrypt hash
    roles: [Role.STUDENT],
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepository,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<Repository<User>>(getRepositoryToken(User));
    configService = module.get<ConfigService>(ConfigService);

    // Prevent onModuleInit from running during tests
    jest.spyOn(service as any, 'seedAdminUser').mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByUsername', () => {
    it('should find user by national code', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getOne.mockResolvedValue(mockUser);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      const result = await service.findByUsername('0123456789');

      expect(result).toEqual(mockUser);
      expect(mockQb.where).toHaveBeenCalled();
      expect(mockQb.addSelect).toHaveBeenCalledWith('user.passwordHash');
    });

    it('should find user by email', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getOne.mockResolvedValue(mockUser);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      const result = await service.findByUsername('student@test.com');

      expect(result).toEqual(mockUser);
    });

    it('should return null when user not found', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getOne.mockResolvedValue(null);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      const result = await service.findByUsername('nonexistent');

      expect(result).toBeNull();
    });

    it('should include student and teacher profiles in query', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getOne.mockResolvedValue(mockUser);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      await service.findByUsername('0123456789');

      expect(mockQb.leftJoinAndSelect).toHaveBeenCalledWith('user.studentProfile', 'studentProfile');
      expect(mockQb.leftJoinAndSelect).toHaveBeenCalledWith('user.teacherProfile', 'teacherProfile');
    });
  });

  describe('findOneById', () => {
    it('should return user by ID with relations', async () => {
      mockRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findOneById('550e8400-e29b-41d4-a716-446655440000');

      expect(result).toEqual(mockUser);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '550e8400-e29b-41d4-a716-446655440000' },
        relations: ['studentProfile', 'teacherProfile'],
      });
    });

    it('should return null if user does not exist', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.findOneById('nonexistent-id');

      expect(result).toBeNull();
    });
  });

  describe('createStudent', () => {
    const createStudentDto: CreateStudentDto = {
      nationalCode: '1111111111',
      firstName: 'سارا',
      lastName: 'محمدی',
      fatherName: 'حسین',
      major: 'علوم تجربی',
      studentCode: 'STD-2024-001',
      parentPhone: '09121234567',
      phone: '09129876543',
      address: 'تهران، خیابان آزادی',
      password: 'student123',
    };

    it('should create a new student successfully', async () => {
      mockRepository.findOne.mockResolvedValue(null); // No existing user
      mockRepository.save.mockResolvedValue({
        ...mockUser,
        nationalCode: createStudentDto.nationalCode,
      });

      const result = await service.createStudent(createStudentDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { nationalCode: createStudentDto.nationalCode },
      });
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result.nationalCode).toBe(createStudentDto.nationalCode);
    });

    it('should throw BadRequestException if user already exists', async () => {
      mockRepository.findOne.mockResolvedValue(mockUser); // User exists

      await expect(service.createStudent(createStudentDto)).rejects.toThrow(BadRequestException);
      await expect(service.createStudent(createStudentDto)).rejects.toThrow('کاربری با این کد ملی وجود دارد');
    });

    it('should hash the password before saving', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      const saveSpy = jest.spyOn(mockRepository, 'save').mockResolvedValue(mockUser as User);

      await service.createStudent(createStudentDto);

      const savedUser = saveSpy.mock.calls[0][0];
      expect(savedUser.passwordHash).toBeDefined();
      expect(savedUser.passwordHash).not.toBe(createStudentDto.password);
      // Password should be bcrypt hash
      expect(savedUser.passwordHash.startsWith('$2b$')).toBe(true);
    });

    it('should use national code as default password if not provided', async () => {
      const dtoWithoutPassword = { ...createStudentDto };
      delete dtoWithoutPassword.password;

      mockRepository.findOne.mockResolvedValue(null);
      const saveSpy = jest.spyOn(mockRepository, 'save').mockResolvedValue(mockUser as User);

      await service.createStudent(dtoWithoutPassword);

      const savedUser = saveSpy.mock.calls[0][0];
      // Check that password was hashed (we can't check exact value but can verify it's a hash)
      expect(savedUser.passwordHash).toBeDefined();
    });

    it('should assign STUDENT role automatically', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      const saveSpy = jest.spyOn(mockRepository, 'save').mockResolvedValue(mockUser as User);

      await service.createStudent(createStudentDto);

      const savedUser = saveSpy.mock.calls[0][0];
      expect(savedUser.roles).toContain(Role.STUDENT);
    });
  });

  describe('findAllStudents', () => {
    it('should return paginated students list', async () => {
      const mockQb = createMockQueryBuilder();
      const mockStudents = [mockUser, { ...mockUser, id: 'another-id' }];
      mockQb.getManyAndCount.mockResolvedValue([mockStudents, 2]);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      const result = await service.findAllStudents({ page: 1, limit: 10 });

      expect(result).toEqual({
        items: mockStudents,
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should filter by search term', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      await service.findAllStudents({ page: 1, limit: 10, search: 'محمد' });

      expect(mockQb.andWhere).toHaveBeenCalled();
    });

    it('should filter by classroom ID', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      await service.findAllStudents({ page: 1, limit: 10, classroomId: 'class-123' });

      expect(mockQb.andWhere).toHaveBeenCalledWith('classroom.id = :classroomId', { classroomId: 'class-123' });
    });

    it('should calculate total pages correctly', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getManyAndCount.mockResolvedValue([[], 25]); // 25 total items
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      const result = await service.findAllStudents({ page: 1, limit: 10 });

      expect(result.totalPages).toBe(3); // ceil(25/10) = 3
    });
  });

  describe('changePassword', () => {
    const changePasswordDto: ChangePasswordDto = {
      currentPassword: 'oldPassword123',
      newPassword: 'newPassword456',
      confirmPassword: 'newPassword456',
    };

    it('should change password successfully', async () => {
      const hashedOldPassword = await bcrypt.hash('oldPassword123', 10);
      const userWithPassword = { ...mockUser, passwordHash: hashedOldPassword };

      const mockQb = createMockQueryBuilder();
      mockQb.getOne.mockResolvedValue(userWithPassword);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);
      mockRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.changePassword(mockUser.id, changePasswordDto);

      expect(result.message).toBe('رمز عبور با موفقیت تغییر یافت');
      expect(mockRepository.update).toHaveBeenCalled();
    });

    it('should throw BadRequestException if passwords do not match', async () => {
      const dto = {
        ...changePasswordDto,
        confirmPassword: 'differentPassword',
      };

      await expect(service.changePassword(mockUser.id, dto)).rejects.toThrow(BadRequestException);
      await expect(service.changePassword(mockUser.id, dto)).rejects.toThrow('رمز عبور جدید و تکرار آن مطابقت ندارند');
    });

    it('should throw UnauthorizedException if current password is wrong', async () => {
      const hashedOldPassword = await bcrypt.hash('oldPassword123', 10);
      const userWithPassword = { ...mockUser, passwordHash: hashedOldPassword };

      const mockQb = createMockQueryBuilder();
      mockQb.getOne.mockResolvedValue(userWithPassword);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      const wrongDto = {
        ...changePasswordDto,
        currentPassword: 'wrongPassword',
      };

      await expect(service.changePassword(mockUser.id, wrongDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.changePassword(mockUser.id, wrongDto)).rejects.toThrow('رمز عبور فعلی نادرست است');
    });

    it('should throw NotFoundException if user does not exist', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getOne.mockResolvedValue(null);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      await expect(service.changePassword('nonexistent-id', changePasswordDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      const updateData = { firstName: 'علی', lastName: 'کریمی' };
      const updatedUser = { ...mockUser, ...updateData };

      mockRepository.update.mockResolvedValue({ affected: 1 });
      mockRepository.findOne.mockResolvedValue(updatedUser);

      const result = await service.update(mockUser.id, updateData);

      expect(result).toEqual(updatedUser);
      expect(mockRepository.update).toHaveBeenCalledWith(mockUser.id, updateData);
    });

    it('should throw NotFoundException if user not found after update', async () => {
      mockRepository.update.mockResolvedValue({ affected: 1 });
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.update('nonexistent-id', {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return all users without role filter', async () => {
      const mockUsers = [mockUser, { ...mockUser, id: 'another-id' }];
      mockRepository.find.mockResolvedValue(mockUsers);

      const result = await service.findAll();

      expect(result).toEqual(mockUsers);
      expect(mockRepository.find).toHaveBeenCalledWith({
        relations: ['teacherProfile', 'studentProfile'],
      });
    });

    it('should filter users by role', async () => {
      const mockQb = createMockQueryBuilder();
      mockQb.getMany.mockResolvedValue([mockUser]);
      mockRepository.createQueryBuilder.mockReturnValue(mockQb);

      const result = await service.findAll(Role.STUDENT);

      expect(mockQb.where).toHaveBeenCalledWith('user.roles LIKE :role', { role: `%${Role.STUDENT}%` });
    });
  });

  describe('getProfileWithActivity', () => {
    it('should return user profile with all fields', async () => {
      mockRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.getProfileWithActivity(mockUser.id);

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('nationalCode');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('firstName');
      expect(result).toHaveProperty('lastName');
      expect(result).toHaveProperty('roles');
    });

    it('should throw NotFoundException if user not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.getProfileWithActivity('nonexistent-id')).rejects.toThrow(NotFoundException);
      await expect(service.getProfileWithActivity('nonexistent-id')).rejects.toThrow('کاربر یافت نشد');
    });
  });
});
