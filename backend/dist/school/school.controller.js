"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchoolController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const school_service_1 = require("./school.service");
const create_grade_level_dto_1 = require("./dto/create-grade-level.dto");
const update_grade_level_dto_1 = require("./dto/update-grade-level.dto");
const create_classroom_dto_1 = require("./dto/create-classroom.dto");
const update_classroom_dto_1 = require("./dto/update-classroom.dto");
const create_schedule_dto_1 = require("./dto/create-schedule.dto");
const create_student_grade_dto_1 = require("./dto/create-student-grade.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const role_enum_1 = require("../common/enums/role.enum");
const create_academic_year_dto_1 = require("./dto/create-academic-year.dto");
const update_academic_year_dto_1 = require("./dto/update-academic-year.dto");
const create_discipline_log_dto_1 = require("./dto/create-discipline-log.dto");
let SchoolController = class SchoolController {
    schoolService;
    constructor(schoolService) {
        this.schoolService = schoolService;
    }
    async getSettings() {
        return this.schoolService.getSettings();
    }
    async updateSettings(settings) {
        const results = [];
        for (const [key, value] of Object.entries(settings)) {
            results.push(await this.schoolService.updateSetting(key, value));
        }
        return results;
    }
    async uploadLogo(file) {
        if (!file) {
            throw new common_1.BadRequestException('File not found');
        }
        const logoUrl = `/uploads/school/${file.filename}`;
        await this.schoolService.updateSetting('logoUrl', logoUrl);
        return {
            message: 'Logo uploaded successfully',
            logoUrl,
        };
    }
    async uploadFavicon(file) {
        if (!file) {
            throw new common_1.BadRequestException('File not found');
        }
        const faviconUrl = `/uploads/school/${file.filename}`;
        await this.schoolService.updateSetting('faviconUrl', faviconUrl);
        return {
            message: 'Favicon uploaded successfully',
            faviconUrl,
        };
    }
    createDisciplineLog(createDisciplineLogDto) {
        return this.schoolService.createDisciplineLog(createDisciplineLogDto);
    }
    findStudentDiscipline(studentId) {
        return this.schoolService.findStudentDisciplineLogs(studentId);
    }
    createAcademicYear(createAcademicYearDto) {
        return this.schoolService.createAcademicYear(createAcademicYearDto);
    }
    findAllAcademicYears() {
        return this.schoolService.findAllAcademicYears();
    }
    findActiveAcademicYear() {
        return this.schoolService.findActiveAcademicYear();
    }
    updateAcademicYear(id, updateAcademicYearDto) {
        return this.schoolService.updateAcademicYear(id, updateAcademicYearDto);
    }
    removeAcademicYear(id) {
        return this.schoolService.removeAcademicYear(id);
    }
    createGradeLevel(createGradeLevelDto) {
        return this.schoolService.createGradeLevel(createGradeLevelDto);
    }
    findAllGradeLevels() {
        return this.schoolService.findAllGradeLevels();
    }
    findOneGradeLevel(id) {
        return this.schoolService.findOneGradeLevel(+id);
    }
    updateGradeLevel(id, updateGradeLevelDto) {
        return this.schoolService.updateGradeLevel(+id, updateGradeLevelDto);
    }
    removeGradeLevel(id) {
        return this.schoolService.removeGradeLevel(+id);
    }
    createClassroom(createClassroomDto) {
        return this.schoolService.createClassroom(createClassroomDto);
    }
    findAllClassrooms() {
        return this.schoolService.findAllClassrooms();
    }
    findOneClassroom(id) {
        return this.schoolService.findOneClassroom(id);
    }
    updateClassroom(id, updateClassroomDto) {
        return this.schoolService.updateClassroom(id, updateClassroomDto);
    }
    removeClassroom(id) {
        return this.schoolService.removeClassroom(id);
    }
    createSchedule(req, createScheduleDto) {
        return this.schoolService.createSchedule(req.user, createScheduleDto);
    }
    findAllSchedules(req) {
        const user = req.user;
        if (user.roles.includes(role_enum_1.Role.ADMIN)) {
            return this.schoolService.findAllSchedules();
        }
        return this.schoolService.findAllSchedules(user);
    }
    findSchedulesByClassroom(classroomId) {
        return this.schoolService.findSchedulesByClassroom(classroomId);
    }
    findStudentSchedule(studentId) {
        return this.schoolService.findStudentSchedule(studentId);
    }
    removeSchedule(id) {
        return this.schoolService.removeSchedule(id);
    }
    createStudentGrade(req, createStudentGradeDto) {
        return this.schoolService.createStudentGrade(req.user, createStudentGradeDto);
    }
    createStudentGradesBulk(req, createStudentGradeDtos) {
        return this.schoolService.createStudentGradesBulk(req.user, createStudentGradeDtos);
    }
    findClassroomGrades(classroomId) {
        return this.schoolService.findClassroomGrades(classroomId);
    }
    findStudentGrades(studentId) {
        return this.schoolService.findStudentGrades(studentId);
    }
    assignStudentToClassroom(classroomId, body) {
        return this.schoolService.assignStudentToClassroom(classroomId, body.studentId);
    }
    removeStudentFromClassroom(classroomId, studentId) {
        return this.schoolService.removeStudentFromClassroom(classroomId, studentId);
    }
    getAvailableStudents(classroomId) {
        return this.schoolService.getAvailableStudents(classroomId);
    }
    getClassroomStats() {
        return this.schoolService.getClassroomStats();
    }
};
exports.SchoolController = SchoolController;
__decorate([
    (0, common_1.Get)('settings'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SchoolController.prototype, "getSettings", null);
__decorate([
    (0, common_1.Patch)('settings'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SchoolController.prototype, "updateSettings", null);
__decorate([
    (0, common_1.Post)('settings/logo'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.diskStorage)({
            destination: './uploads/school',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `logo-${uniqueSuffix}${(0, path_1.extname)(file.originalname)}`);
            },
        }),
        fileFilter: (req, file, cb) => {
            if (!file.originalname.match(/\.(jpg|jpeg|png|gif|svg)$/)) {
                return cb(new common_1.BadRequestException('Only image files are allowed'), false);
            }
            cb(null, true);
        },
        limits: {
            fileSize: 2 * 1024 * 1024,
        },
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SchoolController.prototype, "uploadLogo", null);
__decorate([
    (0, common_1.Post)('settings/favicon'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.diskStorage)({
            destination: './uploads/school',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `favicon-${uniqueSuffix}${(0, path_1.extname)(file.originalname)}`);
            },
        }),
        fileFilter: (req, file, cb) => {
            if (!file.originalname.match(/\.(jpg|jpeg|png|gif|svg|ico)$/)) {
                return cb(new common_1.BadRequestException('Only image or ico files are allowed'), false);
            }
            cb(null, true);
        },
        limits: {
            fileSize: 1 * 1024 * 1024,
        },
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SchoolController.prototype, "uploadFavicon", null);
__decorate([
    (0, common_1.Post)('discipline'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_discipline_log_dto_1.CreateDisciplineLogDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "createDisciplineLog", null);
__decorate([
    (0, common_1.Get)('discipline/student/:studentId'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER, role_enum_1.Role.MANAGER, role_enum_1.Role.STUDENT),
    __param(0, (0, common_1.Param)('studentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findStudentDiscipline", null);
__decorate([
    (0, common_1.Post)('academic-years'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_academic_year_dto_1.CreateAcademicYearDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "createAcademicYear", null);
__decorate([
    (0, common_1.Get)('academic-years'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findAllAcademicYears", null);
__decorate([
    (0, common_1.Get)('academic-years/active'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER, role_enum_1.Role.STUDENT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findActiveAcademicYear", null);
__decorate([
    (0, common_1.Patch)('academic-years/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_academic_year_dto_1.UpdateAcademicYearDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "updateAcademicYear", null);
__decorate([
    (0, common_1.Delete)('academic-years/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "removeAcademicYear", null);
__decorate([
    (0, common_1.Post)('grade-levels'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_grade_level_dto_1.CreateGradeLevelDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "createGradeLevel", null);
__decorate([
    (0, common_1.Get)('grade-levels'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findAllGradeLevels", null);
__decorate([
    (0, common_1.Get)('grade-levels/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findOneGradeLevel", null);
__decorate([
    (0, common_1.Patch)('grade-levels/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_grade_level_dto_1.UpdateGradeLevelDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "updateGradeLevel", null);
__decorate([
    (0, common_1.Delete)('grade-levels/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "removeGradeLevel", null);
__decorate([
    (0, common_1.Post)('classrooms'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_classroom_dto_1.CreateClassroomDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "createClassroom", null);
__decorate([
    (0, common_1.Get)('classrooms'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findAllClassrooms", null);
__decorate([
    (0, common_1.Get)('classrooms/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findOneClassroom", null);
__decorate([
    (0, common_1.Patch)('classrooms/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_classroom_dto_1.UpdateClassroomDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "updateClassroom", null);
__decorate([
    (0, common_1.Delete)('classrooms/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "removeClassroom", null);
__decorate([
    (0, common_1.Post)('schedules'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_schedule_dto_1.CreateScheduleDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "createSchedule", null);
__decorate([
    (0, common_1.Get)('schedules'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findAllSchedules", null);
__decorate([
    (0, common_1.Get)('schedules/classroom/:classroomId'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('classroomId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findSchedulesByClassroom", null);
__decorate([
    (0, common_1.Get)('schedules/student/:studentId'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER, role_enum_1.Role.STUDENT),
    __param(0, (0, common_1.Param)('studentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findStudentSchedule", null);
__decorate([
    (0, common_1.Delete)('schedules/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "removeSchedule", null);
__decorate([
    (0, common_1.Post)('grades'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_student_grade_dto_1.CreateStudentGradeDto]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "createStudentGrade", null);
__decorate([
    (0, common_1.Post)('grades/bulk'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)(new common_1.ParseArrayPipe({ items: create_student_grade_dto_1.CreateStudentGradeDto }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Array]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "createStudentGradesBulk", null);
__decorate([
    (0, common_1.Get)('grades/classroom/:classroomId'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('classroomId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findClassroomGrades", null);
__decorate([
    (0, common_1.Get)('grades/student/:studentId'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.TEACHER, role_enum_1.Role.STUDENT),
    __param(0, (0, common_1.Param)('studentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "findStudentGrades", null);
__decorate([
    (0, common_1.Post)('classrooms/:id/students'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "assignStudentToClassroom", null);
__decorate([
    (0, common_1.Delete)('classrooms/:id/students/:studentId'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('studentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "removeStudentFromClassroom", null);
__decorate([
    (0, common_1.Get)('classrooms/:id/available-students'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "getAvailableStudents", null);
__decorate([
    (0, common_1.Get)('classrooms/stats/overview'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SchoolController.prototype, "getClassroomStats", null);
exports.SchoolController = SchoolController = __decorate([
    (0, common_1.Controller)('school'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [school_service_1.SchoolService])
], SchoolController);
//# sourceMappingURL=school.controller.js.map