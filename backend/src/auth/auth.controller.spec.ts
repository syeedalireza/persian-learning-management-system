import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { Role } from '../common/enums/role.enum';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    login: jest.fn(),
    getUserProfile: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should return access token and user info', async () => {
      const mockUser = {
        id: 'uuid-123',
        email: 'teacher1@school.edu',
        roles: [Role.TEACHER],
      };

      const mockLoginResponse = {
        accessToken: 'jwt-token-123',
        user: mockUser,
      };

      mockAuthService.login.mockResolvedValue(mockLoginResponse);

      const req = { user: mockUser };
      const result = await controller.login(req);

      expect(result).toEqual(mockLoginResponse);
      expect(authService.login).toHaveBeenCalledWith(mockUser);
      expect(authService.login).toHaveBeenCalledTimes(1);
    });

    it('should handle login with different user roles', async () => {
      const studentUser = {
        id: 'uuid-456',
        email: 'student1@school.edu',
        roles: [Role.STUDENT],
      };

      const mockResponse = {
        accessToken: 'jwt-token-456',
        user: studentUser,
      };

      mockAuthService.login.mockResolvedValue(mockResponse);

      const req = { user: studentUser };
      const result = await controller.login(req);

      expect(result.user.roles).toContain(Role.STUDENT);
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      const userId = 'uuid-789';
      const mockProfile = {
        id: userId,
        email: 'admin@school.edu',
        roles: [Role.ADMIN],
        firstName: 'Admin',
        lastName: 'User',
      };

      mockAuthService.getUserProfile.mockResolvedValue(mockProfile);

      const req = { user: { userId } };
      const result = await controller.getProfile(req);

      expect(result).toEqual(mockProfile);
      expect(authService.getUserProfile).toHaveBeenCalledWith(userId);
      expect(authService.getUserProfile).toHaveBeenCalledTimes(1);
    });

    it('should handle profile not found', async () => {
      const userId = 'non-existent-id';
      mockAuthService.getUserProfile.mockResolvedValue(null);

      const req = { user: { userId } };
      const result = await controller.getProfile(req);

      expect(result).toBeNull();
    });
  });
});
