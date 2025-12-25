import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { TeacherProfile } from './entities/teacher-profile.entity';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { Role } from '../common/enums/role.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class TeachersService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
        @InjectRepository(TeacherProfile)
        private teacherProfileRepository: Repository<TeacherProfile>,
    ) {}

    /**
     * لیست تمام معلمان
     */
    async findAll(): Promise<any[]> {
        const teachers = await this.usersRepository.find({
            where: { 
                // Filter users who have teacher role
            },
            relations: ['teacherProfile'],
            order: {
                createdAt: 'DESC',
            },
        });

        // Filter only teachers
        const teacherUsers = teachers.filter(user => 
            user.roles && user.roles.includes(Role.TEACHER)
        );

        return teacherUsers.map(user => ({
            id: user.id,
            nationalCode: user.nationalCode,
            email: user.email,
            phone: user.phone,
            address: user.address,
            profileImage: user.profileImage,
            isActive: user.isActive,
            roles: user.roles,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            teacherProfile: user.teacherProfile,
        }));
    }

    /**
     * یافتن یک معلم با شناسه
     */
    async findOne(id: string): Promise<any> {
        const user = await this.usersRepository.findOne({
            where: { id },
            relations: ['teacherProfile'],
        });

        if (!user) {
            throw new NotFoundException(`معلم با شناسه ${id} یافت نشد`);
        }

        if (!user.roles || !user.roles.includes(Role.TEACHER)) {
            throw new BadRequestException('این کاربر معلم نیست');
        }

        return {
            id: user.id,
            nationalCode: user.nationalCode,
            email: user.email,
            phone: user.phone,
            address: user.address,
            profileImage: user.profileImage,
            isActive: user.isActive,
            roles: user.roles,
            lastLogin: user.lastLogin,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            teacherProfile: user.teacherProfile,
        };
    }

    /**
     * ساخت معلم جدید
     */
    async create(createTeacherDto: CreateTeacherDto): Promise<any> {
        const { 
            nationalCode, 
            firstName, 
            lastName, 
            personnelCode, 
            degree, 
            email, 
            phone, 
            address, 
            password,
            specialization 
        } = createTeacherDto;

        // بررسی تکراری بودن کد ملی (فقط در صورت وجود)
        if (nationalCode) {
            const existingUser = await this.usersRepository.findOne({
                where: { nationalCode },
            });

            if (existingUser) {
                throw new ConflictException('کاربری با این کد ملی قبلاً ثبت شده است');
            }
        }

        // بررسی تکراری بودن کد پرسنلی (فقط در صورت وجود)
        if (personnelCode) {
            const existingPersonnelCode = await this.teacherProfileRepository.findOne({
                where: { personnelCode },
            });

            if (existingPersonnelCode) {
                throw new ConflictException('کد پرسنلی تکراری است');
            }
        }

        // بررسی تکراری بودن ایمیل
        if (email) {
            const existingEmail = await this.usersRepository.findOne({
                where: { email },
            });

            if (existingEmail) {
                throw new ConflictException('این ایمیل قبلاً استفاده شده است');
            }
        }

        // هش کردن رمز عبور
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password || '123456', salt);

        // ساخت کاربر
        const user = this.usersRepository.create({
            nationalCode: nationalCode || undefined,
            email,
            phone,
            address,
            passwordHash,
            firstName,
            lastName,
            roles: [Role.TEACHER],
            isActive: true,
        });

        const savedUser = await this.usersRepository.save(user);

        // ساخت پروفایل معلم
        const teacherProfile = this.teacherProfileRepository.create({
            userId: savedUser.id,
            firstName,
            lastName,
            personnelCode: personnelCode || undefined,
            degree,
            specialization,
        });

        await this.teacherProfileRepository.save(teacherProfile);

        // بازگشت اطلاعات کامل
        return this.findOne(savedUser.id);
    }

    /**
     * ویرایش اطلاعات معلم
     */
    async update(id: string, updateTeacherDto: UpdateTeacherDto): Promise<any> {
        const user = await this.usersRepository.findOne({
            where: { id },
            relations: ['teacherProfile'],
        });

        if (!user) {
            throw new NotFoundException(`معلم با شناسه ${id} یافت نشد`);
        }

        if (!user.roles || !user.roles.includes(Role.TEACHER)) {
            throw new BadRequestException('این کاربر معلم نیست');
        }

        const { 
            firstName, 
            lastName, 
            email, 
            phone, 
            address, 
            personnelCode, 
            degree, 
            specialization,
            isActive 
        } = updateTeacherDto;

        // به‌روزرسانی اطلاعات کاربر
        if (email !== undefined) {
            // بررسی تکراری بودن ایمیل
            if (email && email !== user.email) {
                const existingEmail = await this.usersRepository.findOne({
                    where: { email },
                });

                if (existingEmail) {
                    throw new ConflictException('این ایمیل قبلاً استفاده شده است');
                }
            }
            user.email = email;
        }

        if (phone !== undefined) user.phone = phone;
        if (address !== undefined) user.address = address;
        if (firstName !== undefined) user.firstName = firstName;
        if (lastName !== undefined) user.lastName = lastName;
        if (isActive !== undefined) user.isActive = isActive;

        await this.usersRepository.save(user);

        // به‌روزرسانی پروفایل معلم
        if (user.teacherProfile) {
            if (firstName !== undefined) user.teacherProfile.firstName = firstName;
            if (lastName !== undefined) user.teacherProfile.lastName = lastName;
            if (degree !== undefined) user.teacherProfile.degree = degree;
            if (specialization !== undefined) user.teacherProfile.specialization = specialization;
            
            if (personnelCode !== undefined && personnelCode !== user.teacherProfile.personnelCode) {
                // بررسی تکراری بودن کد پرسنلی جدید
                const existingPersonnelCode = await this.teacherProfileRepository.findOne({
                    where: { personnelCode },
                });

                if (existingPersonnelCode) {
                    throw new ConflictException('کد پرسنلی تکراری است');
                }

                user.teacherProfile.personnelCode = personnelCode;
            }

            await this.teacherProfileRepository.save(user.teacherProfile);
        }

        return this.findOne(id);
    }

    /**
     * حذف معلم (غیرفعال کردن)
     */
    async remove(id: string): Promise<{ message: string }> {
        const user = await this.usersRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException(`معلم با شناسه ${id} یافت نشد`);
        }

        // به جای حذف فیزیکی، فقط غیرفعال می‌کنیم
        user.isActive = false;
        await this.usersRepository.save(user);

        return { message: 'معلم با موفقیت غیرفعال شد' };
    }

    /**
     * آمار معلمان
     */
    async getStatistics(): Promise<any> {
        const allTeachers = await this.findAll();
        
        const totalTeachers = allTeachers.length;
        const activeTeachers = allTeachers.filter(t => t.isActive).length;
        const inactiveTeachers = totalTeachers - activeTeachers;

        // گروه‌بندی بر اساس مدرک
        const degreeGroups = allTeachers.reduce((acc, teacher) => {
            const degree = teacher.teacherProfile?.degree || 'نامشخص';
            acc[degree] = (acc[degree] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return {
            totalTeachers,
            activeTeachers,
            inactiveTeachers,
            degreeGroups,
        };
    }
}

