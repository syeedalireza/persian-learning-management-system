import { Test, TestingModule } from '@nestjs/testing';
import { NoticesController } from './notices.controller';
import { NoticesService } from './notices.service';

describe('NoticesController', () => {
  let controller: NoticesController;
  let noticesService: NoticesService;

  const mockNoticesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findAllPublic: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NoticesController],
      providers: [
        {
          provide: NoticesService,
          useValue: mockNoticesService,
        },
      ],
    }).compile();

    controller = module.get<NoticesController>(NoticesController);
    noticesService = module.get<NoticesService>(NoticesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return public notices', async () => {
      const mockNotices = [
        {
          id: 1,
          title: 'اعلان مهم',
          content: 'محتوای اعلان',
          isPublished: true,
        },
      ];

      mockNoticesService.findAllPublic.mockResolvedValue(mockNotices);

      const result = await controller.findAll();

      expect(result).toEqual(mockNotices);
      expect(noticesService.findAllPublic).toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should create a new notice', async () => {
      const createDto = {
        title: 'New Notice',
        content: 'Notice content',
        priority: 'high',
      };

      const mockUser = {
        userId: 'admin-uuid',
      };

      const mockCreated = {
        id: 1,
        ...createDto,
        createdBy: mockUser.userId,
      };

      mockNoticesService.create.mockResolvedValue(mockCreated);

      const req = { user: mockUser };
      const result = await controller.create(createDto as any, req);

      expect(result).toEqual(mockCreated);
      expect(noticesService.create).toHaveBeenCalledWith(createDto, mockUser);
    });
  });

  describe('update', () => {
    it('should update a notice', async () => {
      const updateDto = {
        title: 'Updated Title',
      };

      const mockUpdated = {
        id: 1,
        title: 'Updated Title',
      };

      mockNoticesService.update.mockResolvedValue(mockUpdated);

      const result = await controller.update('1', updateDto);

      expect(result).toEqual(mockUpdated);
      expect(noticesService.update).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe('remove', () => {
    it('should delete a notice', async () => {
      mockNoticesService.remove.mockResolvedValue({
        message: 'Notice deleted successfully',
      });

      const result = await controller.remove('1');

      expect(result).toHaveProperty('message');
      expect(noticesService.remove).toHaveBeenCalledWith(1);
    });
  });
});
