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
exports.StudentGrade = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const classroom_entity_1 = require("./classroom.entity");
const course_entity_1 = require("../../courses/entities/course.entity");
const academic_year_entity_1 = require("./academic-year.entity");
let StudentGrade = class StudentGrade {
    id;
    student;
    teacher;
    classroom;
    academicYear;
    course;
    title;
    score;
    maxScore;
    date;
    description;
    appealStatus;
    appealComment;
    createdAt;
};
exports.StudentGrade = StudentGrade;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], StudentGrade.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    __metadata("design:type", user_entity_1.User)
], StudentGrade.prototype, "student", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    __metadata("design:type", user_entity_1.User)
], StudentGrade.prototype, "teacher", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => classroom_entity_1.Classroom, { nullable: false }),
    __metadata("design:type", classroom_entity_1.Classroom)
], StudentGrade.prototype, "classroom", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => academic_year_entity_1.AcademicYear, { nullable: false }),
    __metadata("design:type", academic_year_entity_1.AcademicYear)
], StudentGrade.prototype, "academicYear", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course, { nullable: true }),
    __metadata("design:type", course_entity_1.Course)
], StudentGrade.prototype, "course", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], StudentGrade.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float' }),
    __metadata("design:type", Number)
], StudentGrade.prototype, "score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float' }),
    __metadata("design:type", Number)
], StudentGrade.prototype, "maxScore", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date' }),
    __metadata("design:type", Date)
], StudentGrade.prototype, "date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], StudentGrade.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['NONE', 'PENDING', 'RESOLVED', 'REJECTED'],
        default: 'NONE'
    }),
    __metadata("design:type", String)
], StudentGrade.prototype, "appealStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], StudentGrade.prototype, "appealComment", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], StudentGrade.prototype, "createdAt", void 0);
exports.StudentGrade = StudentGrade = __decorate([
    (0, typeorm_1.Entity)('student_grades')
], StudentGrade);
//# sourceMappingURL=student-grade.entity.js.map