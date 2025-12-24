import { Injectable, Logger, OnModuleInit, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { ConfigService } from '@nestjs/config';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class UsersService implements OnModuleInit {
    private readonly logger = new Logger(UsersService.name);

    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
        private configService: ConfigService,
    ) { }

    async onModuleInit() {
        await this.seedAdminUser();
    }

    private async seedAdminUser() {
        const adminNationalCode = '1234567890'; // Default admin national code
        const adminEmail = 'syeedalireza@yahoo.com';
        const adminPassword = 'Shashpp7397'; // Updated password

        const existingAdmin = await this.usersRepository.findOne({
            where: [
                { nationalCode: adminNationalCode },
                { email: adminEmail }
            ]
        });
        
        if (existingAdmin) {
             let updated = false;
             if (!existingAdmin.roles.includes(Role.ADMIN)) {
                 existingAdmin.roles.push(Role.ADMIN);
                 updated = true;
             }
             if (!existingAdmin.email && existingAdmin.nationalCode === adminNationalCode) {
                 existingAdmin.email = adminEmail;
                 updated = true;
             }
             
             // Update password if needed (always update on startup to ensure sync with config)
             const salt = await bcrypt.genSalt(10);
             const passwordHash = await bcrypt.hash(adminPassword, salt);
             // We can compare, but for now we just update to ensure it is set correctly
             // To avoid unnecessary writes, we could check bcrypt.compare, but this runs only on startup
             if (existingAdmin.passwordHash && !await bcrypt.compare(adminPassword, existingAdmin.passwordHash)) {
                existingAdmin.passwordHash = passwordHash;
                updated = true;
                this.logger.log('Admin password updated to configured value.');
             } else if (!existingAdmin.passwordHash) {
                // If passwordHash is missing/null, set it
                existingAdmin.passwordHash = passwordHash;
                updated = true;
                this.logger.log('Admin password set (was missing).');
             }

             if (updated) {
                 await this.usersRepository.save(existingAdmin);
             }
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(adminPassword, salt);

        this.logger.log('Seeding default admin user...');

        const newAdmin = this.usersRepository.create({
            nationalCode: adminNationalCode,
            email: adminEmail,
            passwordHash: passwordHash,
            firstName: 'Admin',
            lastName: 'System',
            roles: [Role.ADMIN],
            isActive: true,
        });

        await this.usersRepository.save(newAdmin);
        this.logger.log(`Default admin user created with National Code: ${adminNationalCode} and Email: ${adminEmail}`);
    }

    async findOneByNationalCode(nationalCode: string): Promise<User | null> {
        return this.usersRepository.createQueryBuilder('user')
            .where('user.nationalCode = :nationalCode', { nationalCode })
            .addSelect('user.passwordHash')
            .leftJoinAndSelect('user.studentProfile', 'studentProfile')
            .leftJoinAndSelect('user.teacherProfile', 'teacherProfile')
            .getOne();
    }

    async findByUsername(username: string): Promise<User | null> {
        console.log('UsersService.findByUsername called with:', username);
        const user = await this.usersRepository.createQueryBuilder('user')
            .where('user.nationalCode = :username OR user.email = :username', { username })
            .addSelect('user.passwordHash')
            .leftJoinAndSelect('user.studentProfile', 'studentProfile')
            .leftJoinAndSelect('user.teacherProfile', 'teacherProfile')
            .getOne();
        console.log('UsersService.findByUsername: Query result:', user ? { ...user, passwordHash: 'HIDDEN' } : 'null');
        return user;
    }

    async findOneById(id: string): Promise<User | null> {
        return this.usersRepository.findOne({
             where: { id },
             relations: ['studentProfile', 'teacherProfile']
        });
    }

    async create(createUserDto: CreateUserDto | Partial<User>): Promise<User> {
        const { password, ...rest } = createUserDto as CreateUserDto;
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password || '123456', salt); // Default password if not provided

        const newUser = this.usersRepository.create({
            ...rest,
            passwordHash,
        });
        return this.usersRepository.save(newUser);
    }
    
    async update(id: string, updateData: Partial<User>): Promise<User> {
        await this.usersRepository.update(id, updateData);
        const user = await this.findOneById(id);
        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }
        return user;
    }

    async findAll(role?: string): Promise<User[]> {
        if (role) {
            return this.usersRepository.createQueryBuilder('user')
                .where(':role = ANY(user.roles)', { role })
                .getMany();
        }
        return this.usersRepository.find();
    }

    async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<User> {
        const user = await this.findOneById(userId);
        if (!user) {
            throw new NotFoundException(`کاربر با شناسه ${userId} یافت نشد`);
        }

        // Update user fields
        Object.assign(user, updateProfileDto);
        
        await this.usersRepository.save(user);
        const updatedUser = await this.findOneById(userId);
        if (!updatedUser) {
            throw new NotFoundException(`کاربر بروزرسانی شده یافت نشد`);
        }
        return updatedUser;
    }

    async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<{ message: string }> {
        const { currentPassword, newPassword, confirmPassword } = changePasswordDto;

        // Validate new password and confirm password match
        if (newPassword !== confirmPassword) {
            throw new BadRequestException('رمز عبور جدید و تکرار آن مطابقت ندارند');
        }

        // Get user with password
        const user = await this.usersRepository.createQueryBuilder('user')
            .where('user.id = :userId', { userId })
            .addSelect('user.passwordHash')
            .getOne();

        if (!user) {
            throw new NotFoundException(`کاربر یافت نشد`);
        }

        // Verify current password
        const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('رمز عبور فعلی نادرست است');
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        // Update password
        await this.usersRepository.update(userId, { passwordHash });

        return { message: 'رمز عبور با موفقیت تغییر یافت' };
    }

    async getProfileWithActivity(userId: string): Promise<any> {
        const user = await this.findOneById(userId);
        if (!user) {
            throw new NotFoundException(`کاربر یافت نشد`);
        }

        // Return user profile with additional info
        return {
            id: user.id,
            nationalCode: user.nationalCode,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            address: user.address,
            profileImage: user.profileImage,
            roles: user.roles,
            isActive: user.isActive,
            lastLogin: user.lastLogin,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            studentProfile: user.studentProfile,
            teacherProfile: user.teacherProfile,
        };
    }
}
