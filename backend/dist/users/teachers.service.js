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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeachersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const teacher_profile_entity_1 = require("./entities/teacher-profile.entity");
const role_enum_1 = require("../common/enums/role.enum");
const bcrypt = __importStar(require("bcrypt"));
let TeachersService = class TeachersService {
    usersRepository;
    teacherProfileRepository;
    constructor(usersRepository, teacherProfileRepository) {
        this.usersRepository = usersRepository;
        this.teacherProfileRepository = teacherProfileRepository;
    }
    async findAll() {
        const teachers = await this.usersRepository.find({
            where: {},
            relations: ['teacherProfile'],
            order: {
                createdAt: 'DESC',
            },
        });
        const teacherUsers = teachers.filter(user => user.roles && user.roles.includes(role_enum_1.Role.TEACHER));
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
    async findOne(id) {
        const user = await this.usersRepository.findOne({
            where: { id },
            relations: ['teacherProfile'],
        });
        if (!user) {
            throw new common_1.NotFoundException(`معلم با شناسه ${id} یافت نشد`);
        }
        if (!user.roles || !user.roles.includes(role_enum_1.Role.TEACHER)) {
            throw new common_1.BadRequestException('این کاربر معلم نیست');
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
    async create(createTeacherDto) {
        const { nationalCode, firstName, lastName, personnelCode, degree, email, phone, address, password, specialization } = createTeacherDto;
        if (nationalCode) {
            const existingUser = await this.usersRepository.findOne({
                where: { nationalCode },
            });
            if (existingUser) {
                throw new common_1.ConflictException('کاربری با این کد ملی قبلاً ثبت شده است');
            }
        }
        if (personnelCode) {
            const existingPersonnelCode = await this.teacherProfileRepository.findOne({
                where: { personnelCode },
            });
            if (existingPersonnelCode) {
                throw new common_1.ConflictException('کد پرسنلی تکراری است');
            }
        }
        if (email) {
            const existingEmail = await this.usersRepository.findOne({
                where: { email },
            });
            if (existingEmail) {
                throw new common_1.ConflictException('این ایمیل قبلاً استفاده شده است');
            }
        }
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password || '123456', salt);
        const user = this.usersRepository.create({
            nationalCode: nationalCode || undefined,
            email,
            phone,
            address,
            passwordHash,
            firstName,
            lastName,
            roles: [role_enum_1.Role.TEACHER],
            isActive: true,
        });
        const savedUser = await this.usersRepository.save(user);
        const teacherProfile = this.teacherProfileRepository.create({
            userId: savedUser.id,
            firstName,
            lastName,
            personnelCode: personnelCode || undefined,
            degree,
            specialization,
        });
        await this.teacherProfileRepository.save(teacherProfile);
        return this.findOne(savedUser.id);
    }
    async update(id, updateTeacherDto) {
        const user = await this.usersRepository.findOne({
            where: { id },
            relations: ['teacherProfile'],
        });
        if (!user) {
            throw new common_1.NotFoundException(`معلم با شناسه ${id} یافت نشد`);
        }
        if (!user.roles || !user.roles.includes(role_enum_1.Role.TEACHER)) {
            throw new common_1.BadRequestException('این کاربر معلم نیست');
        }
        const { firstName, lastName, email, phone, address, personnelCode, degree, specialization, isActive } = updateTeacherDto;
        if (email !== undefined) {
            if (email && email !== user.email) {
                const existingEmail = await this.usersRepository.findOne({
                    where: { email },
                });
                if (existingEmail) {
                    throw new common_1.ConflictException('این ایمیل قبلاً استفاده شده است');
                }
            }
            user.email = email;
        }
        if (phone !== undefined)
            user.phone = phone;
        if (address !== undefined)
            user.address = address;
        if (firstName !== undefined)
            user.firstName = firstName;
        if (lastName !== undefined)
            user.lastName = lastName;
        if (isActive !== undefined)
            user.isActive = isActive;
        await this.usersRepository.save(user);
        if (user.teacherProfile) {
            if (firstName !== undefined)
                user.teacherProfile.firstName = firstName;
            if (lastName !== undefined)
                user.teacherProfile.lastName = lastName;
            if (degree !== undefined)
                user.teacherProfile.degree = degree;
            if (specialization !== undefined)
                user.teacherProfile.specialization = specialization;
            if (personnelCode !== undefined && personnelCode !== user.teacherProfile.personnelCode) {
                const existingPersonnelCode = await this.teacherProfileRepository.findOne({
                    where: { personnelCode },
                });
                if (existingPersonnelCode) {
                    throw new common_1.ConflictException('کد پرسنلی تکراری است');
                }
                user.teacherProfile.personnelCode = personnelCode;
            }
            await this.teacherProfileRepository.save(user.teacherProfile);
        }
        return this.findOne(id);
    }
    async remove(id) {
        const user = await this.usersRepository.findOne({
            where: { id },
        });
        if (!user) {
            throw new common_1.NotFoundException(`معلم با شناسه ${id} یافت نشد`);
        }
        user.isActive = false;
        await this.usersRepository.save(user);
        return { message: 'معلم با موفقیت غیرفعال شد' };
    }
    async getStatistics() {
        const allTeachers = await this.findAll();
        const totalTeachers = allTeachers.length;
        const activeTeachers = allTeachers.filter(t => t.isActive).length;
        const inactiveTeachers = totalTeachers - activeTeachers;
        const degreeGroups = allTeachers.reduce((acc, teacher) => {
            const degree = teacher.teacherProfile?.degree || 'نامشخص';
            acc[degree] = (acc[degree] || 0) + 1;
            return acc;
        }, {});
        return {
            totalTeachers,
            activeTeachers,
            inactiveTeachers,
            degreeGroups,
        };
    }
};
exports.TeachersService = TeachersService;
exports.TeachersService = TeachersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(teacher_profile_entity_1.TeacherProfile)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], TeachersService);
//# sourceMappingURL=teachers.service.js.map