import { Injectable, Logger, OnModuleInit, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { ConfigService } from '@nestjs/config';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { BulkAssignClassDto } from './dto/bulk-assign-class.dto';
import { StudentProfile } from './entities/student-profile.entity';
import { TeacherProfile } from './entities/teacher-profile.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

import * as XLSX from 'xlsx';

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
        await this.seedDemoUser();
    }

    private async seedDemoUser() {
        const demoEmail = 'info@khatamonline.com';
        const demoPassword = 'fAh4!hU6H91Azg';
        const demoNationalCode = '0000000001'; // Dummy national code for demo user

        const existingUser = await this.usersRepository.findOne({
            where: [
                { email: demoEmail },
                { nationalCode: demoNationalCode }
            ],
            relations: ['studentProfile', 'teacherProfile']
        });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(demoPassword, salt);
        const roles = [Role.ADMIN, Role.TEACHER, Role.STUDENT];

        if (existingUser) {
            let updated = false;
            
            // Update password
            if (!existingUser.passwordHash || !await bcrypt.compare(demoPassword, existingUser.passwordHash)) {
                existingUser.passwordHash = passwordHash;
                updated = true;
            }

            // Update roles
            // Check if roles arrays are different (ignoring order)
            const currentRoles = existingUser.roles || [];
            const missingRoles = roles.filter(r => !currentRoles.includes(r));
            if (missingRoles.length > 0) {
                 existingUser.roles = [...new Set([...currentRoles, ...roles])];
                 updated = true;
            }

            // Ensure email matches
            if (existingUser.email !== demoEmail) {
                existingUser.email = demoEmail;
                updated = true;
            }

            // Create profiles if missing
            if (!existingUser.studentProfile) {
                const sp = new StudentProfile();
                sp.firstName = 'Demo';
                sp.lastName = 'User';
                sp.fatherName = 'DemoFather';
                sp.studentCode = demoNationalCode;
                sp.major = 'General';
                sp.parentPhone = '09120000000';
                existingUser.studentProfile = sp;
                updated = true;
            }

            if (!existingUser.teacherProfile) {
                const tp = new TeacherProfile();
                tp.firstName = 'Demo';
                tp.lastName = 'User';
                tp.degree = 'PhD';
                tp.specialization = 'Computer Science';
                existingUser.teacherProfile = tp;
                updated = true;
            }

            if (updated) {
                await this.usersRepository.save(existingUser);
                this.logger.log('Demo user updated.');
            }
        } else {
            this.logger.log('Seeding demo user...');
            const newUser = this.usersRepository.create({
                nationalCode: demoNationalCode,
                email: demoEmail,
                passwordHash: passwordHash,
                firstName: 'Demo',
                lastName: 'User',
                roles: roles,
                isActive: true,
            });

            const sp = new StudentProfile();
            sp.firstName = 'Demo';
            sp.lastName = 'User';
            sp.fatherName = 'DemoFather';
            sp.studentCode = demoNationalCode;
            sp.major = 'General';
            sp.parentPhone = '09120000000';
            newUser.studentProfile = sp;

            const tp = new TeacherProfile();
            tp.firstName = 'Demo';
            tp.lastName = 'User';
            tp.degree = 'PhD';
            tp.specialization = 'Computer Science';
            newUser.teacherProfile = tp;

            await this.usersRepository.save(newUser);
            this.logger.log(`Demo user created: ${demoEmail}`);
        }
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

    async createStudent(createStudentDto: CreateStudentDto): Promise<User> {
        const {
            nationalCode, firstName, lastName, fatherName, password,
            phone, parentPhone, address, major, studentCode, classroomId, gender
        } = createStudentDto;

        // Check if user exists
        const existingUser = await this.usersRepository.findOne({ where: { nationalCode } });
        if (existingUser) {
            throw new BadRequestException('کاربری با این کد ملی وجود دارد');
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password || nationalCode, salt); // Default password = nationalCode

        const user = new User();
        user.nationalCode = nationalCode;
        user.email = `${nationalCode}@student.local`; // Generate a dummy email or make email optional
        user.firstName = firstName;
        user.lastName = lastName;
        user.phone = phone;
        user.address = address || '';
        user.passwordHash = passwordHash;
        user.roles = [Role.STUDENT];
        user.isActive = true;

        if (classroomId) {
            user.classroom = { id: classroomId } as any;
        }

        const profile = new StudentProfile();
        profile.firstName = firstName;
        profile.lastName = lastName;
        profile.fatherName = fatherName;
        profile.major = major;
        profile.parentPhone = parentPhone;
        profile.studentCode = studentCode || nationalCode;

        user.studentProfile = profile;

        return this.usersRepository.save(user);
    }

    async findAllStudents(query: { page?: number, limit?: number, search?: string, classroomId?: string, gradeLevelId?: string }) {
        const { page = 1, limit = 10, search, classroomId, gradeLevelId } = query;
        const skip = (page - 1) * limit;

        const qb = this.usersRepository.createQueryBuilder('user')
            .leftJoinAndSelect('user.studentProfile', 'studentProfile')
            .leftJoinAndSelect('user.classroom', 'classroom')
            .leftJoinAndSelect('classroom.gradeLevel', 'gradeLevel')
            .where('user.roles LIKE :role', { role: `%${Role.STUDENT}%` })
            .orderBy('user.createdAt', 'DESC');

        if (search) {
            qb.andWhere('(user.firstName LIKE :search OR user.lastName LIKE :search OR user.nationalCode LIKE :search)', { search: `%${search}%` });
        }

        if (classroomId) {
            qb.andWhere('classroom.id = :classroomId', { classroomId });
        }

        if (gradeLevelId) {
            qb.andWhere('gradeLevel.id = :gradeLevelId', { gradeLevelId });
        }

        const [items, total] = await qb.take(limit).skip(skip).getManyAndCount();

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }
    
    async importStudents(fileBuffer: Buffer) {
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet);

        const results = {
            total: rows.length,
            success: 0,
            failed: 0,
            errors: [] as string[]
        };

        for (const [index, row] of rows.entries()) {
            try {
                // Map Excel columns to DTO
                const rowData = row as any;
                
                // Basic Validation
                if (!rowData['NationalCode'] || !rowData['FirstName'] || !rowData['LastName']) {
                    throw new Error('اطلاعات ضروری (کد ملی، نام، نام خانوادگی) ناقص است');
                }

                const createDto: CreateStudentDto = {
                    nationalCode: String(rowData['NationalCode']),
                    firstName: String(rowData['FirstName']),
                    lastName: String(rowData['LastName']),
                    fatherName: String(rowData['FatherName'] || '-'),
                    major: String(rowData['Major'] || 'عمومی'),
                    studentCode: String(rowData['StudentCode'] || rowData['NationalCode']),
                    parentPhone: String(rowData['ParentPhone'] || ''),
                    phone: String(rowData['Phone'] || ''),
                    address: String(rowData['Address'] || ''),
                    // Optional: classroomId if provided in excel, or handle logic
                };

                // Use createStudent but catch potential duplicates
                // Since createStudent throws BadRequest if exists, we catch it
                await this.createStudent(createDto);
                results.success++;
            } catch (error: any) {
                results.failed++;
                const errorMsg = error.message || 'خطای ناشناخته';
                results.errors.push(`ردیف ${index + 2}: ${errorMsg} (کد ملی: ${(row as any)['NationalCode']})`);
            }
        }

        return results;
    }

    async assignStudentsToClass(dto: BulkAssignClassDto) {
        const { studentIds, classroomId } = dto;
        
        // Update all users in the list to have this classroomId
        // Using query builder for bulk update is efficient
        // Note: Relation id is updated. In TypeORM, user.classroom = { id: classroomId } works with save,
        // or we can update the foreign key column directly if we know it (usually classroomId).
        // Let's assume the FK column is 'classroomId' in DB, but TypeORM maps it via relation.
        
        // We need to check if classroom exists?
        // Ideally yes, but foreign key constraint will fail if not.
        
        // Using query builder to update relation column
        // We can't easily update relation column directly via update() without knowing exact column name (usually classroomId)
        // Let's try to update using TypeORM's way.
        
        // Since we want to update multiple rows
        // await this.usersRepository.update({ id: In(studentIds) }, { classroom: { id: classroomId } });
        // This syntax usually works in TypeORM for relations if using save/update with entity-like object
        
        // However, the `update` method takes criteria and partial entity.
        // { classroom: { id: classroomId } } might not work directly in `update` for all drivers/versions.
        // It's safer to load and save if count is small, OR use query builder to update the FK column explicitly if we know the name.
        // In User entity: @ManyToOne(() => Classroom, ...) 
        // Default column name is `classroomId`.
        
        await this.usersRepository.createQueryBuilder()
            .update(User)
            .set({ classroom: { id: classroomId } as any })
            .where("id IN (:...ids)", { ids: studentIds })
            .execute();
            
        return { message: 'Students assigned successfully' };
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
            // Since roles is stored as simple-array (comma-separated string),
            // we use FIND_IN_SET or LIKE to filter
            return this.usersRepository.createQueryBuilder('user')
                .leftJoinAndSelect('user.teacherProfile', 'teacherProfile')
                .leftJoinAndSelect('user.studentProfile', 'studentProfile')
                .where('user.roles LIKE :role', { role: `%${role}%` })
                .getMany();
        }
        return this.usersRepository.find({
            relations: ['teacherProfile', 'studentProfile'],
        });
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
