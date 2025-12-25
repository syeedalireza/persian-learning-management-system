"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchoolModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const school_service_1 = require("./school.service");
const school_controller_1 = require("./school.controller");
const academic_year_entity_1 = require("./entities/academic-year.entity");
const classroom_entity_1 = require("./entities/classroom.entity");
const grade_level_entity_1 = require("./entities/grade-level.entity");
const schedule_entity_1 = require("./entities/schedule.entity");
const student_grade_entity_1 = require("./entities/student-grade.entity");
const class_enrollment_entity_1 = require("./entities/class-enrollment.entity");
const discipline_log_entity_1 = require("./entities/discipline-log.entity");
const lesson_entity_1 = require("../courses/entities/lesson.entity");
const school_settings_entity_1 = require("./entities/school-settings.entity");
let SchoolModule = class SchoolModule {
};
exports.SchoolModule = SchoolModule;
exports.SchoolModule = SchoolModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                academic_year_entity_1.AcademicYear,
                classroom_entity_1.Classroom,
                grade_level_entity_1.GradeLevel,
                schedule_entity_1.Schedule,
                student_grade_entity_1.StudentGrade,
                class_enrollment_entity_1.ClassEnrollment,
                discipline_log_entity_1.DisciplineLog,
                lesson_entity_1.Lesson,
                school_settings_entity_1.SchoolSettings
            ]),
        ],
        controllers: [school_controller_1.SchoolController],
        providers: [school_service_1.SchoolService],
        exports: [school_service_1.SchoolService],
    })
], SchoolModule);
//# sourceMappingURL=school.module.js.map