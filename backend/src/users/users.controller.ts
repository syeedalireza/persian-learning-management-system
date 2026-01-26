import { Controller, Get, Body, Patch, Param, UseGuards, Post, Request, UseInterceptors, UploadedFile, BadRequestException, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, memoryStorage } from 'multer';
import { extname } from 'path';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { BulkAssignClassDto } from './dto/bulk-assign-class.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Create a new user', description: 'Admin-only endpoint to create users' })
    @ApiResponse({ status: 201, description: 'User created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
    @ApiResponse({ status: 409, description: 'Conflict - user already exists' })
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create(createUserDto);
    }

    @Post('students')
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Create a new student', description: 'Create student with profile information' })
    @ApiResponse({ status: 201, description: 'Student created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    createStudent(@Body() createStudentDto: CreateStudentDto) {
        return this.usersService.createStudent(createStudentDto);
    }

    @Post('students/import')
    @Roles(Role.ADMIN)
    @UseInterceptors(FileInterceptor('file', {
        storage: memoryStorage(),
        fileFilter: (req, file, cb) => {
            if (!file.originalname.match(/\.(xlsx|xls)$/)) {
                return cb(new BadRequestException('فقط فایل‌های اکسل (xlsx, xls) مجاز هستند'), false);
            }
            cb(null, true);
        },
    }))
    async importStudents(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('فایل اکسل یافت نشد');
        }
        return this.usersService.importStudents(file.buffer);
    }

    @Post('students/bulk-assign')
    @Roles(Role.ADMIN)
    bulkAssign(@Body() dto: BulkAssignClassDto) {
        return this.usersService.assignStudentsToClass(dto);
    }

    @Get('students')
    @Roles(Role.ADMIN, Role.TEACHER, Role.MANAGER)
    @ApiOperation({ summary: 'Get all students', description: 'Retrieve paginated list of students with filters' })
    @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
    @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
    @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by name or student code' })
    @ApiQuery({ name: 'classroomId', required: false, type: String })
    @ApiQuery({ name: 'gradeLevelId', required: false, type: String })
    @ApiResponse({ status: 200, description: 'Students retrieved successfully' })
    findAllStudents(
        @Query('page') page?: number,
        @Query('limit') limit?: number,
        @Query('search') search?: string,
        @Query('classroomId') classroomId?: string,
        @Query('gradeLevelId') gradeLevelId?: string,
    ) {
        return this.usersService.findAllStudents({ 
            page: page ? +page : 1, 
            limit: limit ? +limit : 10, 
            search, 
            classroomId, 
            gradeLevelId 
        });
    }

    @Get()
    @Roles(Role.ADMIN, Role.TEACHER)
    @ApiOperation({ summary: 'Get all users', description: 'Retrieve all users, optionally filtered by role' })
    @ApiQuery({ name: 'role', required: false, enum: Role, description: 'Filter by user role' })
    @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
    findAll(@Query('role') role?: string) {
        return this.usersService.findAll(role);
    }

    @Patch(':id')
    @Roles(Role.ADMIN)
    update(@Param('id') id: string, @Body() updateUserDto: Partial<User>) {
        return this.usersService.update(id, updateUserDto);
    }

    // ========== Profile Management Endpoints ==========
    
    @Get('profile/me')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get my profile', description: 'Get current authenticated user profile with activity' })
    @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async getMyProfile(@Request() req) {
        return this.usersService.getProfileWithActivity(req.user.userId);
    }

    @Patch('profile/me')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Update my profile', description: 'Update current user profile information' })
    @ApiResponse({ status: 200, description: 'Profile updated successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async updateMyProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
        return this.usersService.updateProfile(req.user.userId, updateProfileDto);
    }

    @Post('profile/change-password')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Change password', description: 'Change current user password' })
    @ApiResponse({ status: 200, description: 'Password changed successfully' })
    @ApiResponse({ status: 400, description: 'Invalid current password or validation failed' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async changePassword(@Request() req, @Body() changePasswordDto: ChangePasswordDto) {
        return this.usersService.changePassword(req.user.userId, changePasswordDto);
    }

    @Post('profile/upload-image')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Upload profile image', description: 'Upload user profile picture (max 5MB, jpg/png/gif)' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'Image file (jpg, jpeg, png, gif)'
                }
            }
        }
    })
    @ApiResponse({ status: 200, description: 'Image uploaded successfully' })
    @ApiResponse({ status: 400, description: 'Invalid file type or size' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/profiles',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `profile-${uniqueSuffix}${extname(file.originalname)}`);
            },
        }),
        fileFilter: (req, file, cb) => {
            if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
                return cb(new BadRequestException('فقط فایل‌های تصویری مجاز هستند'), false);
            }
            cb(null, true);
        },
        limits: {
            fileSize: 5 * 1024 * 1024, // 5MB
        },
    }))
    async uploadProfileImage(@Request() req, @UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('فایل تصویر یافت نشد');
        }

        const imageUrl = `/uploads/profiles/${file.filename}`;
        
        // Update user profile image
        await this.usersService.updateProfile(req.user.userId, { profileImage: imageUrl });

        return {
            message: 'تصویر پروفایل با موفقیت آپلود شد',
            imageUrl,
        };
    }

    @Post('profile/upload-signature')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/signatures',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `sig-${uniqueSuffix}${extname(file.originalname)}`);
            },
        }),
        fileFilter: (req, file, cb) => {
            if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
                return cb(new BadRequestException('فقط فایل‌های تصویری مجاز هستند'), false);
            }
            cb(null, true);
        },
        limits: {
            fileSize: 2 * 1024 * 1024, // 2MB
        },
    }))
    async uploadSignature(@Request() req, @UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('فایل امضا یافت نشد');
        }

        const imageUrl = `/uploads/signatures/${file.filename}`;
        
        await this.usersService.updateProfile(req.user.userId, { signatureImage: imageUrl });

        return {
            message: 'امضای دیجیتال با موفقیت آپلود شد',
            imageUrl,
        };
    }
}
