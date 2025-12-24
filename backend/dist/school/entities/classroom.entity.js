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
exports.Classroom = void 0;
const typeorm_1 = require("typeorm");
const grade_level_entity_1 = require("./grade-level.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const academic_year_entity_1 = require("./academic-year.entity");
let Classroom = class Classroom {
    id;
    title;
    gradeLevel;
    academicYear;
    students;
};
exports.Classroom = Classroom;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Classroom.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Classroom.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => grade_level_entity_1.GradeLevel, (gradeLevel) => gradeLevel.classrooms, { nullable: false, eager: true }),
    __metadata("design:type", grade_level_entity_1.GradeLevel)
], Classroom.prototype, "gradeLevel", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => academic_year_entity_1.AcademicYear, (academicYear) => academicYear.classrooms, { nullable: false, eager: true }),
    __metadata("design:type", academic_year_entity_1.AcademicYear)
], Classroom.prototype, "academicYear", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_entity_1.User, (user) => user.classroom),
    __metadata("design:type", Array)
], Classroom.prototype, "students", void 0);
exports.Classroom = Classroom = __decorate([
    (0, typeorm_1.Entity)('classrooms')
], Classroom);
//# sourceMappingURL=classroom.entity.js.map