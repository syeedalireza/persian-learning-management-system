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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourseOffering = void 0;
const typeorm_1 = require("typeorm");
const classroom_entity_1 = require("../../school/entities/classroom.entity");
const subject_entity_1 = require("./subject.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const weekly_schedule_entity_1 = require("./weekly-schedule.entity");
let CourseOffering = class CourseOffering {
    id;
    classroom;
    classId;
    subject;
    subjectId;
    teacher;
    teacherId;
    weeklySchedules;
};
exports.CourseOffering = CourseOffering;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], CourseOffering.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => classroom_entity_1.Classroom, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'classId' }),
    __metadata("design:type", classroom_entity_1.Classroom)
], CourseOffering.prototype, "classroom", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], CourseOffering.prototype, "classId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => subject_entity_1.Subject, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'subjectId' }),
    __metadata("design:type", subject_entity_1.Subject)
], CourseOffering.prototype, "subject", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], CourseOffering.prototype, "subjectId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'teacherId' }),
    __metadata("design:type", user_entity_1.User)
], CourseOffering.prototype, "teacher", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], CourseOffering.prototype, "teacherId", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => weekly_schedule_entity_1.WeeklySchedule, (schedule) => schedule.courseOffering),
    __metadata("design:type", Array)
], CourseOffering.prototype, "weeklySchedules", void 0);
exports.CourseOffering = CourseOffering = __decorate([
    (0, typeorm_1.Entity)('course_offerings')
], CourseOffering);
//# sourceMappingURL=course-offering.entity.js.map