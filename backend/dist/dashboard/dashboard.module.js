"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardModule = void 0;
const common_1 = require("@nestjs/common");
const dashboard_controller_1 = require("./dashboard.controller");
const dashboard_service_1 = require("./dashboard.service");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("../users/entities/user.entity");
const discipline_log_entity_1 = require("../school/entities/discipline-log.entity");
const weekly_schedule_entity_1 = require("../courses/entities/weekly-schedule.entity");
const schedule_entity_1 = require("../school/entities/schedule.entity");
const student_grade_entity_1 = require("../school/entities/student-grade.entity");
const assignment_entity_1 = require("../courses/entities/assignment.entity");
const submission_entity_1 = require("../courses/entities/submission.entity");
const course_offering_entity_1 = require("../courses/entities/course-offering.entity");
const class_enrollment_entity_1 = require("../school/entities/class-enrollment.entity");
let DashboardModule = class DashboardModule {
};
exports.DashboardModule = DashboardModule;
exports.DashboardModule = DashboardModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                discipline_log_entity_1.DisciplineLog,
                weekly_schedule_entity_1.WeeklySchedule,
                schedule_entity_1.Schedule,
                student_grade_entity_1.StudentGrade,
                assignment_entity_1.Assignment,
                submission_entity_1.Submission,
                course_offering_entity_1.CourseOffering,
                class_enrollment_entity_1.ClassEnrollment,
            ]),
        ],
        controllers: [dashboard_controller_1.DashboardController],
        providers: [dashboard_service_1.DashboardService],
    })
], DashboardModule);
//# sourceMappingURL=dashboard.module.js.map