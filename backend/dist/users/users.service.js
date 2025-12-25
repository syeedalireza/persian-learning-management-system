"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var UsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const bcrypt = __importStar(require("bcrypt"));
const role_enum_1 = require("../common/enums/role.enum");
const config_1 = require("@nestjs/config");
const student_profile_entity_1 = require("./entities/student-profile.entity");
const XLSX = __importStar(require("xlsx"));
let UsersService = UsersService_1 = class UsersService {
    usersRepository;
    configService;
    logger = new common_1.Logger(UsersService_1.name);
    constructor(usersRepository, configService) {
        this.usersRepository = usersRepository;
        this.configService = configService;
    }
    async onModuleInit() {
        await this.seedAdminUser();
    }
    async seedAdminUser() {
        const adminNationalCode = '1234567890';
        const adminEmail = 'syeedalireza@yahoo.com';
        const adminPassword = 'Shashpp7397';
        const existingAdmin = await this.usersRepository.findOne({
            where: [
                { nationalCode: adminNationalCode },
                { email: adminEmail }
            ]
        });
        if (existingAdmin) {
            let updated = false;
            if (!existingAdmin.roles.includes(role_enum_1.Role.ADMIN)) {
                existingAdmin.roles.push(role_enum_1.Role.ADMIN);
                updated = true;
            }
            if (!existingAdmin.email && existingAdmin.nationalCode === adminNationalCode) {
                existingAdmin.email = adminEmail;
                updated = true;
            }
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(adminPassword, salt);
            if (existingAdmin.passwordHash && !await bcrypt.compare(adminPassword, existingAdmin.passwordHash)) {
                existingAdmin.passwordHash = passwordHash;
                updated = true;
                this.logger.log('Admin password updated to configured value.');
            }
            else if (!existingAdmin.passwordHash) {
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
            roles: [role_enum_1.Role.ADMIN],
            isActive: true,
        });
        await this.usersRepository.save(newAdmin);
        this.logger.log(`Default admin user created with National Code: ${adminNationalCode} and Email: ${adminEmail}`);
    }
    async findOneByNationalCode(nationalCode) {
        return this.usersRepository.createQueryBuilder('user')
            .where('user.nationalCode = :nationalCode', { nationalCode })
            .addSelect('user.passwordHash')
            .leftJoinAndSelect('user.studentProfile', 'studentProfile')
            .leftJoinAndSelect('user.teacherProfile', 'teacherProfile')
            .getOne();
    }
    async findByUsername(username) {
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
    async findOneById(id) {
        return this.usersRepository.findOne({
            where: { id },
            relations: ['studentProfile', 'teacherProfile']
        });
    }
    async create(createUserDto) {
        const { password, ...rest } = createUserDto;
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password || '123456', salt);
        const newUser = this.usersRepository.create({
            ...rest,
            passwordHash,
        });
        return this.usersRepository.save(newUser);
    }
    async createStudent(createStudentDto) {
        const { nationalCode, firstName, lastName, fatherName, password, phone, parentPhone, address, major, studentCode, classroomId, gender } = createStudentDto;
        const existingUser = await this.usersRepository.findOne({ where: { nationalCode } });
        if (existingUser) {
            throw new common_1.BadRequestException('کاربری با این کد ملی وجود دارد');
        }
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password || nationalCode, salt);
        const user = new user_entity_1.User();
        user.nationalCode = nationalCode;
        user.email = `${nationalCode}@student.local`;
        user.firstName = firstName;
        user.lastName = lastName;
        user.phone = phone;
        user.address = address || '';
        user.passwordHash = passwordHash;
        user.roles = [role_enum_1.Role.STUDENT];
        user.isActive = true;
        if (classroomId) {
            user.classroom = { id: classroomId };
        }
        const profile = new student_profile_entity_1.StudentProfile();
        profile.firstName = firstName;
        profile.lastName = lastName;
        profile.fatherName = fatherName;
        profile.major = major;
        profile.parentPhone = parentPhone;
        profile.studentCode = studentCode || nationalCode;
        user.studentProfile = profile;
        return this.usersRepository.save(user);
    }
    async findAllStudents(query) {
        const { page = 1, limit = 10, search, classroomId, gradeLevelId } = query;
        const skip = (page - 1) * limit;
        const qb = this.usersRepository.createQueryBuilder('user')
            .leftJoinAndSelect('user.studentProfile', 'studentProfile')
            .leftJoinAndSelect('user.classroom', 'classroom')
            .leftJoinAndSelect('classroom.gradeLevel', 'gradeLevel')
            .where('user.roles LIKE :role', { role: `%${role_enum_1.Role.STUDENT}%` })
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
    async importStudents(fileBuffer) {
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet);
        const results = {
            total: rows.length,
            success: 0,
            failed: 0,
            errors: []
        };
        for (const [index, row] of rows.entries()) {
            try {
                const rowData = row;
                if (!rowData['NationalCode'] || !rowData['FirstName'] || !rowData['LastName']) {
                    throw new Error('اطلاعات ضروری (کد ملی، نام، نام خانوادگی) ناقص است');
                }
                const createDto = {
                    nationalCode: String(rowData['NationalCode']),
                    firstName: String(rowData['FirstName']),
                    lastName: String(rowData['LastName']),
                    fatherName: String(rowData['FatherName'] || '-'),
                    major: String(rowData['Major'] || 'عمومی'),
                    studentCode: String(rowData['StudentCode'] || rowData['NationalCode']),
                    parentPhone: String(rowData['ParentPhone'] || ''),
                    phone: String(rowData['Phone'] || ''),
                    address: String(rowData['Address'] || ''),
                };
                await this.createStudent(createDto);
                results.success++;
            }
            catch (error) {
                results.failed++;
                const errorMsg = error.message || 'خطای ناشناخته';
                results.errors.push(`ردیف ${index + 2}: ${errorMsg} (کد ملی: ${row['NationalCode']})`);
            }
        }
        return results;
    }
    async assignStudentsToClass(dto) {
        const { studentIds, classroomId } = dto;
        await this.usersRepository.createQueryBuilder()
            .update(user_entity_1.User)
            .set({ classroom: { id: classroomId } })
            .where("id IN (:...ids)", { ids: studentIds })
            .execute();
        return { message: 'Students assigned successfully' };
    }
    async update(id, updateData) {
        await this.usersRepository.update(id, updateData);
        const user = await this.findOneById(id);
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        return user;
    }
    async findAll(role) {
        if (role) {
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
    async updateProfile(userId, updateProfileDto) {
        const user = await this.findOneById(userId);
        if (!user) {
            throw new common_1.NotFoundException(`کاربر با شناسه ${userId} یافت نشد`);
        }
        Object.assign(user, updateProfileDto);
        await this.usersRepository.save(user);
        const updatedUser = await this.findOneById(userId);
        if (!updatedUser) {
            throw new common_1.NotFoundException(`کاربر بروزرسانی شده یافت نشد`);
        }
        return updatedUser;
    }
    async changePassword(userId, changePasswordDto) {
        const { currentPassword, newPassword, confirmPassword } = changePasswordDto;
        if (newPassword !== confirmPassword) {
            throw new common_1.BadRequestException('رمز عبور جدید و تکرار آن مطابقت ندارند');
        }
        const user = await this.usersRepository.createQueryBuilder('user')
            .where('user.id = :userId', { userId })
            .addSelect('user.passwordHash')
            .getOne();
        if (!user) {
            throw new common_1.NotFoundException(`کاربر یافت نشد`);
        }
        const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('رمز عبور فعلی نادرست است');
        }
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);
        await this.usersRepository.update(userId, { passwordHash });
        return { message: 'رمز عبور با موفقیت تغییر یافت' };
    }
    async getProfileWithActivity(userId) {
        const user = await this.findOneById(userId);
        if (!user) {
            throw new common_1.NotFoundException(`کاربر یافت نشد`);
        }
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
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = UsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        config_1.ConfigService])
], UsersService);
//# sourceMappingURL=users.service.js.map