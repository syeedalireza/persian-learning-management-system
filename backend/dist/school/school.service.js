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
var SchoolService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchoolService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const grade_level_entity_1 = require("./entities/grade-level.entity");
const classroom_entity_1 = require("./entities/classroom.entity");
const schedule_entity_1 = require("./entities/schedule.entity");
const student_grade_entity_1 = require("./entities/student-grade.entity");
const academic_year_entity_1 = require("./entities/academic-year.entity");
const school_settings_entity_1 = require("./entities/school-settings.entity");
const user_entity_1 = require("../users/entities/user.entity");
const discipline_log_entity_1 = require("./entities/discipline-log.entity");
const role_enum_1 = require("../common/enums/role.enum");
let SchoolService = SchoolService_1 = class SchoolService {
    gradeLevelRepository;
    classroomRepository;
    scheduleRepository;
    studentGradeRepository;
    academicYearRepository;
    disciplineLogRepository;
    schoolSettingsRepository;
    logger = new common_1.Logger(SchoolService_1.name);
    constructor(gradeLevelRepository, classroomRepository, scheduleRepository, studentGradeRepository, academicYearRepository, disciplineLogRepository, schoolSettingsRepository) {
        this.gradeLevelRepository = gradeLevelRepository;
        this.classroomRepository = classroomRepository;
        this.scheduleRepository = scheduleRepository;
        this.studentGradeRepository = studentGradeRepository;
        this.academicYearRepository = academicYearRepository;
        this.disciplineLogRepository = disciplineLogRepository;
        this.schoolSettingsRepository = schoolSettingsRepository;
    }
    async getSettings() {
        const settings = await this.schoolSettingsRepository.find();
        const result = {};
        settings.forEach(s => result[s.key] = s.value);
        return result;
    }
    async updateSetting(key, value) {
        let setting = await this.schoolSettingsRepository.findOneBy({ key });
        if (!setting) {
            setting = this.schoolSettingsRepository.create({ key, value });
        }
        else {
            setting.value = value;
        }
        return await this.schoolSettingsRepository.save(setting);
    }
    async onModuleInit() {
        const count = await this.academicYearRepository.count();
        if (count === 0) {
            const currentYear = new Date().getFullYear();
            const nextYear = currentYear + 1;
            const defaultAcademicYear = this.academicYearRepository.create({
                title: `${currentYear}-${nextYear}`,
                isCurrent: true,
                startDate: new Date(`${currentYear}-09-01`),
                endDate: new Date(`${nextYear}-06-30`),
            });
            await this.academicYearRepository.save(defaultAcademicYear);
            this.logger.log(`Default academic year ${currentYear}-${nextYear} created.`);
        }
    }
    async createAcademicYear(createAcademicYearDto) {
        console.log('Processing createAcademicYear:', JSON.stringify(createAcademicYearDto));
        if (createAcademicYearDto.isCurrent) {
            const currentYears = await this.academicYearRepository.find({ where: { isCurrent: true } });
            if (currentYears.length > 0) {
                await this.academicYearRepository.update({ isCurrent: true }, { isCurrent: false });
            }
        }
        if (createAcademicYearDto.startDate) {
            createAcademicYearDto.startDate = new Date(createAcademicYearDto.startDate).toISOString().split('T')[0];
        }
        if (createAcademicYearDto.endDate) {
            createAcademicYearDto.endDate = new Date(createAcademicYearDto.endDate).toISOString().split('T')[0];
        }
        console.log('Modified DTO:', JSON.stringify(createAcademicYearDto));
        const academicYear = this.academicYearRepository.create(createAcademicYearDto);
        return await this.academicYearRepository.save(academicYear);
    }
    async findAllAcademicYears() {
        return await this.academicYearRepository.find({ order: { startDate: 'DESC' } });
    }
    async findActiveAcademicYear() {
        const activeYear = await this.academicYearRepository.findOne({ where: { isCurrent: true } });
        if (!activeYear) {
            const latest = await this.academicYearRepository.find({ order: { startDate: 'DESC' }, take: 1 });
            if (!latest || latest.length === 0)
                throw new common_1.NotFoundException('No academic years found');
            return latest[0];
        }
        return activeYear;
    }
    async updateAcademicYear(id, updateAcademicYearDto) {
        const academicYear = await this.academicYearRepository.findOneBy({ id });
        if (!academicYear)
            throw new common_1.NotFoundException('Academic year not found');
        if (updateAcademicYearDto.isCurrent) {
            const currentYears = await this.academicYearRepository.find({ where: { isCurrent: true } });
            if (currentYears.length > 0) {
                await this.academicYearRepository.update({ isCurrent: true }, { isCurrent: false });
            }
        }
        if (updateAcademicYearDto.startDate) {
            updateAcademicYearDto.startDate = new Date(updateAcademicYearDto.startDate).toISOString().split('T')[0];
        }
        if (updateAcademicYearDto.endDate) {
            updateAcademicYearDto.endDate = new Date(updateAcademicYearDto.endDate).toISOString().split('T')[0];
        }
        Object.assign(academicYear, updateAcademicYearDto);
        return await this.academicYearRepository.save(academicYear);
    }
    async removeAcademicYear(id) {
        const academicYear = await this.academicYearRepository.findOne({
            where: { id },
            relations: ['classrooms']
        });
        if (!academicYear) {
            throw new common_1.NotFoundException('Academic year not found');
        }
        if (academicYear.isCurrent) {
            throw new common_1.BadRequestException('Cannot delete the current active academic year');
        }
        if (academicYear.classrooms && academicYear.classrooms.length > 0) {
            throw new common_1.BadRequestException('Cannot delete academic year with existing classrooms');
        }
        await this.academicYearRepository.remove(academicYear);
    }
    async createGradeLevel(createGradeLevelDto) {
        const gradeLevel = this.gradeLevelRepository.create(createGradeLevelDto);
        return await this.gradeLevelRepository.save(gradeLevel);
    }
    async findAllGradeLevels() {
        return await this.gradeLevelRepository.find({ relations: ['classrooms'] });
    }
    async findOneGradeLevel(id) {
        const gradeLevel = await this.gradeLevelRepository.findOne({ where: { id }, relations: ['classrooms'] });
        if (!gradeLevel) {
            throw new common_1.NotFoundException(`Grade level with ID ${id} not found`);
        }
        return gradeLevel;
    }
    async updateGradeLevel(id, updateGradeLevelDto) {
        const gradeLevel = await this.findOneGradeLevel(id);
        Object.assign(gradeLevel, updateGradeLevelDto);
        return await this.gradeLevelRepository.save(gradeLevel);
    }
    async removeGradeLevel(id) {
        const gradeLevel = await this.findOneGradeLevel(id);
        await this.gradeLevelRepository.remove(gradeLevel);
    }
    async createClassroom(createClassroomDto) {
        const gradeLevel = await this.findOneGradeLevel(createClassroomDto.gradeLevelId);
        let academicYear;
        if (createClassroomDto.academicYearId) {
            const foundYear = await this.academicYearRepository.findOneBy({ id: createClassroomDto.academicYearId });
            if (!foundYear)
                throw new common_1.NotFoundException('Academic year not found');
            academicYear = foundYear;
        }
        else {
            academicYear = await this.findActiveAcademicYear();
        }
        const classroom = this.classroomRepository.create({
            title: createClassroomDto.title,
            gradeLevel: gradeLevel,
            academicYear: academicYear,
        });
        return await this.classroomRepository.save(classroom);
    }
    async findAllClassrooms() {
        try {
            const activeYear = await this.findActiveAcademicYear();
            return await this.classroomRepository.find({
                where: { academicYear: { id: activeYear.id } },
                relations: ['gradeLevel', 'students']
            });
        }
        catch (error) {
            return await this.classroomRepository.find({
                relations: ['gradeLevel', 'students', 'academicYear']
            });
        }
    }
    async findOneClassroom(id) {
        const classroom = await this.classroomRepository.findOne({ where: { id }, relations: ['gradeLevel', 'students', 'academicYear'] });
        if (!classroom) {
            throw new common_1.NotFoundException(`Classroom with ID ${id} not found`);
        }
        return classroom;
    }
    async updateClassroom(id, updateClassroomDto) {
        const classroom = await this.findOneClassroom(id);
        if (updateClassroomDto.title) {
            classroom.title = updateClassroomDto.title;
        }
        if (updateClassroomDto.gradeLevelId) {
            const gradeLevel = await this.findOneGradeLevel(updateClassroomDto.gradeLevelId);
            classroom.gradeLevel = gradeLevel;
        }
        return await this.classroomRepository.save(classroom);
    }
    async removeClassroom(id) {
        const classroom = await this.findOneClassroom(id);
        await this.classroomRepository.remove(classroom);
    }
    async createSchedule(teacher, createScheduleDto) {
        const classroom = await this.findOneClassroom(createScheduleDto.classroomId);
        if (!classroom)
            throw new common_1.NotFoundException('Classroom not found');
        const schedule = this.scheduleRepository.create({
            ...createScheduleDto,
            teacher,
            classroom,
            academicYear: classroom.academicYear,
            course: createScheduleDto.courseId ? { id: createScheduleDto.courseId } : null,
        });
        return await this.scheduleRepository.save(schedule);
    }
    async findAllSchedules(teacher) {
        try {
            const activeYear = await this.findActiveAcademicYear();
            const where = { academicYear: { id: activeYear.id } };
            if (teacher) {
                where.teacher = { id: teacher.id };
            }
            return await this.scheduleRepository.find({
                where,
                relations: ['classroom', 'course', 'teacher'],
                order: { dayOfWeek: 'ASC', startTime: 'ASC' }
            });
        }
        catch (error) {
            const where = {};
            if (teacher) {
                where.teacher = { id: teacher.id };
            }
            return await this.scheduleRepository.find({
                where,
                relations: ['classroom', 'course', 'teacher', 'academicYear'],
                order: { dayOfWeek: 'ASC', startTime: 'ASC' }
            });
        }
    }
    async findSchedulesByClassroom(classroomId) {
        return await this.scheduleRepository.find({
            where: { classroom: { id: classroomId } },
            relations: ['classroom', 'course', 'teacher'],
            order: { dayOfWeek: 'ASC', startTime: 'ASC' }
        });
    }
    async removeSchedule(id) {
        await this.scheduleRepository.delete(id);
    }
    async createStudentGrade(teacher, createStudentGradeDto) {
        const classroom = await this.findOneClassroom(createStudentGradeDto.classroomId);
        if (createStudentGradeDto.date) {
            createStudentGradeDto.date = new Date(createStudentGradeDto.date).toISOString().split('T')[0];
        }
        const grade = this.studentGradeRepository.create({
            ...createStudentGradeDto,
            teacher,
            student: { id: createStudentGradeDto.studentId },
            classroom,
            academicYear: classroom.academicYear,
            course: createStudentGradeDto.courseId ? { id: createStudentGradeDto.courseId } : null,
        });
        return await this.studentGradeRepository.save(grade);
    }
    async createStudentGradesBulk(teacher, createStudentGradeDtos) {
        if (!createStudentGradeDtos.length)
            return [];
        const grades = [];
        for (const dto of createStudentGradeDtos) {
            if (dto.date) {
                dto.date = new Date(dto.date).toISOString().split('T')[0];
            }
            const classroom = await this.classroomRepository.findOne({ where: { id: dto.classroomId }, relations: ['academicYear'] });
            if (classroom) {
                grades.push(this.studentGradeRepository.create({
                    ...dto,
                    teacher,
                    student: { id: dto.studentId },
                    classroom,
                    academicYear: classroom.academicYear,
                    course: dto.courseId ? { id: dto.courseId } : null,
                }));
            }
        }
        return await this.studentGradeRepository.save(grades);
    }
    async findStudentGrades(studentId) {
        return await this.studentGradeRepository.find({
            where: { student: { id: studentId } },
            relations: ['classroom', 'course', 'teacher'],
            order: { date: 'DESC' }
        });
    }
    async findClassroomGrades(classroomId) {
        return await this.studentGradeRepository.find({
            where: { classroom: { id: classroomId } },
            relations: ['student', 'course', 'teacher'],
            order: { date: 'DESC' }
        });
    }
    async createDisciplineLog(createDisciplineLogDto) {
        const log = this.disciplineLogRepository.create({
            student: { id: createDisciplineLogDto.studentId },
            type: createDisciplineLogDto.type,
            description: createDisciplineLogDto.description,
            scoreDeduction: createDisciplineLogDto.scoreDeduction || 0,
            date: new Date(),
        });
        return await this.disciplineLogRepository.save(log);
    }
    async findStudentDisciplineLogs(studentId) {
        return await this.disciplineLogRepository.find({
            where: { student: { id: studentId } },
            order: { createdAt: 'DESC' }
        });
    }
    async findStudentSchedule(studentId) {
        const student = await this.classroomRepository.manager.findOne(user_entity_1.User, {
            where: { id: studentId },
            relations: ['classroom']
        });
        if (!student || !student.classroom) {
            return [];
        }
        return await this.findSchedulesByClassroom(student.classroom.id);
    }
    async assignStudentToClassroom(classroomId, studentId) {
        const classroom = await this.findOneClassroom(classroomId);
        const student = await this.classroomRepository.manager.findOne(user_entity_1.User, {
            where: { id: studentId },
            relations: ['classroom']
        });
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        student.classroom = classroom;
        await this.classroomRepository.manager.save(student);
        return this.findOneClassroom(classroomId);
    }
    async removeStudentFromClassroom(classroomId, studentId) {
        const classroom = await this.findOneClassroom(classroomId);
        const student = await this.classroomRepository.manager.findOne(user_entity_1.User, {
            where: { id: studentId, classroom: { id: classroomId } }
        });
        if (!student) {
            throw new common_1.NotFoundException('Student not found in this classroom');
        }
        student.classroom = null;
        await this.classroomRepository.manager.save(student);
        return this.findOneClassroom(classroomId);
    }
    async getAvailableStudents(classroomId) {
        const students = await this.classroomRepository.manager.find(user_entity_1.User, {
            where: [
                { classroom: (0, typeorm_2.IsNull)() },
            ],
            relations: ['studentProfile'],
            order: {
                firstName: 'ASC',
            }
        });
        return students.filter(user => user.roles.includes(role_enum_1.Role.STUDENT));
    }
    async getClassroomStats() {
        const activeYear = await this.findActiveAcademicYear();
        const classrooms = await this.classroomRepository.find({
            where: { academicYear: { id: activeYear.id } },
            relations: ['students', 'gradeLevel']
        });
        const totalClasses = classrooms.length;
        const totalStudents = classrooms.reduce((sum, c) => sum + (c.students?.length || 0), 0);
        const emptyClasses = classrooms.filter(c => !c.students || c.students.length === 0).length;
        const averageStudents = totalClasses > 0 ? Math.round(totalStudents / totalClasses) : 0;
        const gradeLevelStats = {};
        classrooms.forEach(c => {
            const gradeTitle = c.gradeLevel?.title || 'بدون پایه';
            if (!gradeLevelStats[gradeTitle]) {
                gradeLevelStats[gradeTitle] = 0;
            }
            gradeLevelStats[gradeTitle]++;
        });
        return {
            totalClasses,
            totalStudents,
            emptyClasses,
            averageStudents,
            gradeLevelStats,
        };
    }
};
exports.SchoolService = SchoolService;
exports.SchoolService = SchoolService = SchoolService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(grade_level_entity_1.GradeLevel)),
    __param(1, (0, typeorm_1.InjectRepository)(classroom_entity_1.Classroom)),
    __param(2, (0, typeorm_1.InjectRepository)(schedule_entity_1.Schedule)),
    __param(3, (0, typeorm_1.InjectRepository)(student_grade_entity_1.StudentGrade)),
    __param(4, (0, typeorm_1.InjectRepository)(academic_year_entity_1.AcademicYear)),
    __param(5, (0, typeorm_1.InjectRepository)(discipline_log_entity_1.DisciplineLog)),
    __param(6, (0, typeorm_1.InjectRepository)(school_settings_entity_1.SchoolSettings)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], SchoolService);
//# sourceMappingURL=school.service.js.map