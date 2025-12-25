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
exports.LessonsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const lesson_entity_1 = require("./entities/lesson.entity");
const section_entity_1 = require("./entities/section.entity");
const grade_level_entity_1 = require("../school/entities/grade-level.entity");
const classroom_entity_1 = require("../school/entities/classroom.entity");
const schedule_entity_1 = require("../school/entities/schedule.entity");
const user_entity_1 = require("../users/entities/user.entity");
let LessonsService = class LessonsService {
    lessonsRepository;
    sectionsRepository;
    gradeLevelsRepository;
    classroomsRepository;
    schedulesRepository;
    usersRepository;
    constructor(lessonsRepository, sectionsRepository, gradeLevelsRepository, classroomsRepository, schedulesRepository, usersRepository) {
        this.lessonsRepository = lessonsRepository;
        this.sectionsRepository = sectionsRepository;
        this.gradeLevelsRepository = gradeLevelsRepository;
        this.classroomsRepository = classroomsRepository;
        this.schedulesRepository = schedulesRepository;
        this.usersRepository = usersRepository;
    }
    async findAll(filters) {
        const query = this.lessonsRepository.createQueryBuilder('lesson')
            .leftJoinAndSelect('lesson.gradeLevel', 'gradeLevel')
            .leftJoinAndSelect('lesson.teacher', 'teacher')
            .leftJoinAndSelect('lesson.classroom', 'classroom')
            .leftJoinAndSelect('lesson.section', 'section');
        if (filters.search) {
            query.andWhere('lesson.title LIKE :search', { search: `%${filters.search}%` });
        }
        if (filters.type) {
            query.andWhere('lesson.type = :type', { type: filters.type });
        }
        if (filters.gradeLevelId) {
            query.andWhere('lesson.gradeLevelId = :gradeLevelId', { gradeLevelId: filters.gradeLevelId });
        }
        if (filters.teacherId) {
            query.andWhere('lesson.teacherId = :teacherId', { teacherId: filters.teacherId });
        }
        if (filters.isFreePreview !== undefined) {
            query.andWhere('lesson.isFreePreview = :isFreePreview', { isFreePreview: filters.isFreePreview });
        }
        const sortBy = filters.sortBy || 'createdAt';
        const sortOrder = filters.sortOrder || 'DESC';
        query.orderBy(`lesson.${sortBy}`, sortOrder);
        return query.getMany();
    }
    async findOne(id) {
        const lesson = await this.lessonsRepository.findOne({
            where: { id },
            relations: ['gradeLevel', 'teacher', 'classroom', 'section'],
        });
        if (!lesson) {
            throw new common_1.NotFoundException('درس یافت نشد');
        }
        return lesson;
    }
    async create(createLessonDto) {
        const lesson = this.lessonsRepository.create({
            title: createLessonDto.title,
            description: createLessonDto.description,
            type: lesson_entity_1.LessonType.VIDEO,
            durationMinutes: 0,
            isFreePreview: false,
        });
        if (createLessonDto.gradeLevelId) {
            const gradeLevel = await this.gradeLevelsRepository.findOne({ where: { id: createLessonDto.gradeLevelId } });
            if (gradeLevel) {
                lesson.gradeLevel = gradeLevel;
            }
        }
        if (createLessonDto.teacherId) {
            const teacher = await this.usersRepository.findOne({ where: { id: createLessonDto.teacherId } });
            if (teacher) {
                lesson.teacher = teacher;
            }
        }
        if (createLessonDto.classroomId) {
            const classroom = await this.classroomsRepository.findOne({ where: { id: createLessonDto.classroomId } });
            if (classroom) {
                lesson.classroom = classroom;
            }
        }
        return this.lessonsRepository.save(lesson);
    }
    async update(id, updateLessonDto) {
        const lesson = await this.findOne(id);
        if (updateLessonDto.title !== undefined)
            lesson.title = updateLessonDto.title;
        if (updateLessonDto.description !== undefined)
            lesson.description = updateLessonDto.description;
        if (updateLessonDto.gradeLevelId !== undefined) {
            if (updateLessonDto.gradeLevelId) {
                const gradeLevel = await this.gradeLevelsRepository.findOne({ where: { id: updateLessonDto.gradeLevelId } });
                if (gradeLevel) {
                    lesson.gradeLevel = gradeLevel;
                }
            }
            else {
                lesson.gradeLevel = null;
            }
        }
        if (updateLessonDto.teacherId !== undefined) {
            if (updateLessonDto.teacherId) {
                const teacher = await this.usersRepository.findOne({ where: { id: updateLessonDto.teacherId } });
                if (teacher) {
                    lesson.teacher = teacher;
                }
            }
            else {
                lesson.teacher = null;
            }
        }
        if (updateLessonDto.classroomId !== undefined) {
            if (updateLessonDto.classroomId) {
                const classroom = await this.classroomsRepository.findOne({ where: { id: updateLessonDto.classroomId } });
                if (classroom) {
                    lesson.classroom = classroom;
                }
            }
            else {
                lesson.classroom = null;
            }
        }
        return this.lessonsRepository.save(lesson);
    }
    async remove(id) {
        const lesson = await this.findOne(id);
        return this.lessonsRepository.remove(lesson);
    }
    async duplicate(id, data) {
        const originalLesson = await this.findOne(id);
        const duplicatedLesson = this.lessonsRepository.create({
            title: `کپی از: ${originalLesson.title}`,
            description: originalLesson.description,
            type: originalLesson.type,
            contentUrl: originalLesson.contentUrl,
            textContent: originalLesson.textContent,
            durationMinutes: originalLesson.durationMinutes,
            isFreePreview: originalLesson.isFreePreview,
        });
        if (data.gradeLevelId) {
            const gradeLevel = await this.gradeLevelsRepository.findOne({ where: { id: data.gradeLevelId } });
            if (gradeLevel) {
                duplicatedLesson.gradeLevel = gradeLevel;
            }
        }
        else if (originalLesson.gradeLevel) {
            duplicatedLesson.gradeLevel = originalLesson.gradeLevel;
        }
        if (data.teacherId) {
            const teacher = await this.usersRepository.findOne({ where: { id: data.teacherId } });
            if (teacher) {
                duplicatedLesson.teacher = teacher;
            }
        }
        else if (originalLesson.teacher) {
            duplicatedLesson.teacher = originalLesson.teacher;
        }
        if (data.classroomId) {
            const classroom = await this.classroomsRepository.findOne({ where: { id: data.classroomId } });
            if (classroom) {
                duplicatedLesson.classroom = classroom;
            }
        }
        else if (originalLesson.classroom) {
            duplicatedLesson.classroom = originalLesson.classroom;
        }
        return this.lessonsRepository.save(duplicatedLesson);
    }
    async bulkDelete(ids) {
        return this.lessonsRepository.delete({ id: (0, typeorm_2.In)(ids) });
    }
    async getStats() {
        const totalLessons = await this.lessonsRepository.count();
        const videoCount = await this.lessonsRepository.count({ where: { type: lesson_entity_1.LessonType.VIDEO } });
        const quizCount = await this.lessonsRepository.count({ where: { type: lesson_entity_1.LessonType.QUIZ } });
        const articleCount = await this.lessonsRepository.count({ where: { type: lesson_entity_1.LessonType.ARTICLE } });
        const freeLessons = await this.lessonsRepository.count({ where: { isFreePreview: true } });
        const totalDuration = await this.lessonsRepository
            .createQueryBuilder('lesson')
            .select('SUM(lesson.durationMinutes)', 'total')
            .getRawOne();
        const teachersCount = await this.lessonsRepository
            .createQueryBuilder('lesson')
            .select('COUNT(DISTINCT lesson.teacherId)', 'count')
            .where('lesson.teacherId IS NOT NULL')
            .getRawOne();
        const gradeLevelsCount = await this.lessonsRepository
            .createQueryBuilder('lesson')
            .select('COUNT(DISTINCT lesson.gradeLevelId)', 'count')
            .where('lesson.gradeLevelId IS NOT NULL')
            .getRawOne();
        return {
            totalLessons,
            videoCount,
            quizCount,
            articleCount,
            freeLessons,
            totalDurationMinutes: parseInt(totalDuration?.total || '0'),
            totalDurationHours: Math.round(parseInt(totalDuration?.total || '0') / 60),
            teachersCount: parseInt(teachersCount?.count || '0'),
            gradeLevelsCount: parseInt(gradeLevelsCount?.count || '0'),
        };
    }
    async getSchedules(lessonId) {
        return this.schedulesRepository.find({
            where: { lesson: { id: lessonId } },
            order: { dayOfWeek: 'ASC', startTime: 'ASC' }
        });
    }
    async addSchedule(lessonId, scheduleData) {
        const lesson = await this.findOne(lessonId);
        const schedule = this.schedulesRepository.create({
            lesson,
            dayOfWeek: scheduleData.dayOfWeek,
            startTime: scheduleData.startTime,
            endTime: scheduleData.endTime,
            teacher: lesson.teacher,
            classroom: lesson.classroom,
        });
        return this.schedulesRepository.save(schedule);
    }
    async removeSchedule(scheduleId) {
        return this.schedulesRepository.delete(scheduleId);
    }
};
exports.LessonsService = LessonsService;
exports.LessonsService = LessonsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(1, (0, typeorm_1.InjectRepository)(section_entity_1.Section)),
    __param(2, (0, typeorm_1.InjectRepository)(grade_level_entity_1.GradeLevel)),
    __param(3, (0, typeorm_1.InjectRepository)(classroom_entity_1.Classroom)),
    __param(4, (0, typeorm_1.InjectRepository)(schedule_entity_1.Schedule)),
    __param(5, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], LessonsService);
//# sourceMappingURL=lessons.service.js.map