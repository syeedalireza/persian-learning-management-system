"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const courses_service_1 = require("./courses.service");
const courses_controller_1 = require("./courses.controller");
const sections_service_1 = require("./sections.service");
const sections_controller_1 = require("./sections.controller");
const lessons_service_1 = require("./lessons.service");
const lessons_controller_1 = require("./lessons.controller");
const course_entity_1 = require("./entities/course.entity");
const section_entity_1 = require("./entities/section.entity");
const lesson_entity_1 = require("./entities/lesson.entity");
const enrollment_entity_1 = require("./entities/enrollment.entity");
const subject_entity_1 = require("./entities/subject.entity");
const course_offering_entity_1 = require("./entities/course-offering.entity");
const weekly_schedule_entity_1 = require("./entities/weekly-schedule.entity");
const assignment_entity_1 = require("./entities/assignment.entity");
const submission_entity_1 = require("./entities/submission.entity");
const gradebook_entity_1 = require("./entities/gradebook.entity");
const grade_level_entity_1 = require("../school/entities/grade-level.entity");
const classroom_entity_1 = require("../school/entities/classroom.entity");
const schedule_entity_1 = require("../school/entities/schedule.entity");
const user_entity_1 = require("../users/entities/user.entity");
let CoursesModule = class CoursesModule {
};
exports.CoursesModule = CoursesModule;
exports.CoursesModule = CoursesModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([
                course_entity_1.Course,
                section_entity_1.Section,
                lesson_entity_1.Lesson,
                enrollment_entity_1.Enrollment,
                subject_entity_1.Subject,
                course_offering_entity_1.CourseOffering,
                weekly_schedule_entity_1.WeeklySchedule,
                assignment_entity_1.Assignment,
                submission_entity_1.Submission,
                gradebook_entity_1.Gradebook,
                grade_level_entity_1.GradeLevel,
                classroom_entity_1.Classroom,
                schedule_entity_1.Schedule,
                user_entity_1.User
            ])],
        controllers: [courses_controller_1.CoursesController, sections_controller_1.SectionsController, lessons_controller_1.LessonsController],
        providers: [courses_service_1.CoursesService, sections_service_1.SectionsService, lessons_service_1.LessonsService],
        exports: [courses_service_1.CoursesService],
    })
], CoursesModule);
//# sourceMappingURL=courses.module.js.map