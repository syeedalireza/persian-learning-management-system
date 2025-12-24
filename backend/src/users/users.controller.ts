import { Controller, Get, Body, Patch, Param, UseGuards, Post, Request, UseInterceptors, UploadedFile, BadRequestException, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    @Roles(Role.ADMIN)
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create(createUserDto);
    }

    @Get()
    @Roles(Role.ADMIN, Role.TEACHER)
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
    async getMyProfile(@Request() req) {
        return this.usersService.getProfileWithActivity(req.user.userId);
    }

    @Patch('profile/me')
    @UseGuards(JwtAuthGuard)
    async updateMyProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
        return this.usersService.updateProfile(req.user.userId, updateProfileDto);
    }

    @Post('profile/change-password')
    @UseGuards(JwtAuthGuard)
    async changePassword(@Request() req, @Body() changePasswordDto: ChangePasswordDto) {
        return this.usersService.changePassword(req.user.userId, changePasswordDto);
    }

    @Post('profile/upload-image')
    @UseGuards(JwtAuthGuard)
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
}
