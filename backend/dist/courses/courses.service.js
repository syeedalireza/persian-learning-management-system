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
exports.CoursesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const course_entity_1 = require("./entities/course.entity");
const enrollment_entity_1 = require("./entities/enrollment.entity");
let CoursesService = class CoursesService {
    coursesRepository;
    enrollmentRepository;
    constructor(coursesRepository, enrollmentRepository) {
        this.coursesRepository = coursesRepository;
        this.enrollmentRepository = enrollmentRepository;
    }
    create(createCourseDto, instructor) {
        const course = this.coursesRepository.create({
            ...createCourseDto,
            instructor,
        });
        return this.coursesRepository.save(course);
    }
    findAll() {
        return this.coursesRepository.find({
            relations: ['instructor', 'category'],
        });
    }
    findAllByInstructor(instructor) {
        return this.coursesRepository.find({
            where: { instructor: { id: instructor.id } },
            relations: ['category'],
        });
    }
    findOne(id) {
        return this.coursesRepository.findOne({
            where: { id },
            relations: ['instructor', 'category', 'sections', 'sections.lessons'],
        });
    }
    async update(id, updateCourseDto) {
        await this.coursesRepository.update(id, updateCourseDto);
        return this.findOne(id);
    }
    remove(id) {
        return this.coursesRepository.delete(id);
    }
    async enroll(user, courseId) {
        const course = await this.findOne(courseId);
        if (!course) {
            throw new Error('Course not found');
        }
        const existingEnrollment = await this.enrollmentRepository.findOne({
            where: {
                user: { id: user.id },
                course: { id: courseId },
            },
        });
        if (existingEnrollment) {
            return existingEnrollment;
        }
        const enrollment = this.enrollmentRepository.create({
            user,
            course,
        });
        return this.enrollmentRepository.save(enrollment);
    }
    async findMyCourses(user) {
        return this.enrollmentRepository.find({
            where: { user: { id: user.id } },
            relations: ['course', 'course.instructor', 'course.category'],
            order: { enrolledAt: 'DESC' },
        });
    }
    async getInstructorStats(instructor) {
        const courses = await this.coursesRepository.find({
            where: { instructor: { id: instructor.id } },
            relations: ['enrollments'],
        });
        const totalCourses = courses.length;
        let totalStudents = 0;
        let totalEarnings = 0;
        courses.forEach(course => {
            const enrollmentCount = course.enrollments.length;
            totalStudents += enrollmentCount;
            totalEarnings += enrollmentCount * Number(course.price);
        });
        return {
            totalCourses,
            totalStudents,
            totalEarnings,
            courseRating: 4.8,
        };
    }
    async getProgress(user, courseId) {
        return this.enrollmentRepository.findOne({
            where: {
                user: { id: user.id },
                course: { id: courseId },
            },
        });
    }
};
exports.CoursesService = CoursesService;
exports.CoursesService = CoursesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(1, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], CoursesService);
//# sourceMappingURL=courses.service.js.map