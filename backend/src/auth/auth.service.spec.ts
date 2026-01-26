import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  // Mock user data - realistic test data
  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    nationalCode: '1234567890',
    email: 'test@example.com',
    firstName: 'علی',
    lastName: 'احمدی',
    passwordHash: '', // will be set in beforeEach
    roles: [Role.STUDENT],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    // Generate a real bcrypt hash for testing password comparison
    const salt = await bcrypt.genSalt(10);
    mockUser.passwordHash = await bcrypt.hash('password123', salt);

    // Create mock implementations
    const mockUsersService = {
      findByUsername: jest.fn(),
      update: jest.fn(),
      findOneById: jest.fn(),
    };

    const mockJwtService = {
      sign: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(authService).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user object without password when credentials are valid', async () => {
      // Arrange
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(mockUser as any);

      // Act
      const result = await authService.validateUser('1234567890', 'password123');

      // Assert
      expect(result).toBeDefined();
      expect(result.nationalCode).toBe('1234567890');
      expect(result.passwordHash).toBeUndefined(); // Password should be excluded
      expect(usersService.findByUsername).toHaveBeenCalledWith('1234567890');
    });

    it('should return null when user is not found', async () => {
      // Arrange
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(null);

      // Act
      const result = await authService.validateUser('nonexistent', 'password123');

      // Assert
      expect(result).toBeNull();
      expect(usersService.findByUsername).toHaveBeenCalledWith('nonexistent');
    });

    it('should return null when password is incorrect', async () => {
      // Arrange
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(mockUser as any);

      // Act
      const result = await authService.validateUser('1234567890', 'wrongpassword');

      // Assert
      expect(result).toBeNull();
    });

    it('should accept both national code and email as username', async () => {
      // Test with email
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(mockUser as any);
      
      const resultEmail = await authService.validateUser('test@example.com', 'password123');
      
      expect(resultEmail).toBeDefined();
      expect(usersService.findByUsername).toHaveBeenCalledWith('test@example.com');
    });

    // Edge case: empty password
    it('should return null when password is empty string', async () => {
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(mockUser as any);
      
      const result = await authService.validateUser('1234567890', '');
      
      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    const userWithoutPassword = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      nationalCode: '1234567890',
      email: 'test@example.com',
      firstName: 'علی',
      lastName: 'احمدی',
      roles: [Role.STUDENT],
    };

    it('should return access token and user object', async () => {
      // Arrange
      const mockToken = 'mock.jwt.token';
      jest.spyOn(jwtService, 'sign').mockReturnValue(mockToken);
      jest.spyOn(usersService, 'update').mockResolvedValue(mockUser as any);

      // Act
      const result = await authService.login(userWithoutPassword);

      // Assert
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('user');
      expect(result.access_token).toBe(mockToken);
      expect(result.user).toEqual(userWithoutPassword);
    });

    it('should update user last login time', async () => {
      // Arrange
      const mockToken = 'mock.jwt.token';
      jest.spyOn(jwtService, 'sign').mockReturnValue(mockToken);
      jest.spyOn(usersService, 'update').mockResolvedValue(mockUser as any);

      // Act
      await authService.login(userWithoutPassword);

      // Assert
      expect(usersService.update).toHaveBeenCalledWith(
        userWithoutPassword.id,
        expect.objectContaining({
          lastLogin: expect.any(Date),
        }),
      );
    });

    it('should create JWT payload with correct user data', async () => {
      // Arrange
      const mockToken = 'mock.jwt.token';
      jest.spyOn(jwtService, 'sign').mockReturnValue(mockToken);
      jest.spyOn(usersService, 'update').mockResolvedValue(mockUser as any);

      // Act
      await authService.login(userWithoutPassword);

      // Assert
      expect(jwtService.sign).toHaveBeenCalledWith({
        nationalCode: userWithoutPassword.nationalCode,
        sub: userWithoutPassword.id,
        roles: userWithoutPassword.roles,
      });
    });

    // Test with admin role
    it('should work correctly for users with multiple roles', async () => {
      const adminUser = {
        ...userWithoutPassword,
        roles: [Role.ADMIN, Role.TEACHER],
      };

      const mockToken = 'admin.jwt.token';
      jest.spyOn(jwtService, 'sign').mockReturnValue(mockToken);
      jest.spyOn(usersService, 'update').mockResolvedValue(mockUser as any);

      const result = await authService.login(adminUser);

      expect(jwtService.sign).toHaveBeenCalledWith({
        nationalCode: adminUser.nationalCode,
        sub: adminUser.id,
        roles: adminUser.roles,
      });
    });
  });

  describe('getUserProfile', () => {
    it('should return user profile by ID', async () => {
      // Arrange
      const userId = '123e4567-e89b-12d3-a456-426614174000';
      jest.spyOn(usersService, 'findOneById').mockResolvedValue(mockUser as any);

      // Act
      const result = await authService.getUserProfile(userId);

      // Assert
      expect(result).toEqual(mockUser);
      expect(usersService.findOneById).toHaveBeenCalledWith(userId);
    });

    it('should return null when user is not found', async () => {
      // Arrange
      const userId = 'nonexistent-id';
      jest.spyOn(usersService, 'findOneById').mockResolvedValue(null);

      // Act
      const result = await authService.getUserProfile(userId);

      // Assert
      expect(result).toBeNull();
    });
  });
});
