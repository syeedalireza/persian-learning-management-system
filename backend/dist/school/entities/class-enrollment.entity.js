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
exports.ClassEnrollment = void 0;
const typeorm_1 = require("typeorm");
const classroom_entity_1 = require("./classroom.entity");
const user_entity_1 = require("../../users/entities/user.entity");
let ClassEnrollment = class ClassEnrollment {
    id;
    classroom;
    classId;
    student;
    studentId;
    enrolledAt;
};
exports.ClassEnrollment = ClassEnrollment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ClassEnrollment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => classroom_entity_1.Classroom, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'classId' }),
    __metadata("design:type", classroom_entity_1.Classroom)
], ClassEnrollment.prototype, "classroom", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], ClassEnrollment.prototype, "classId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'studentId' }),
    __metadata("design:type", user_entity_1.User)
], ClassEnrollment.prototype, "student", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], ClassEnrollment.prototype, "studentId", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ClassEnrollment.prototype, "enrolledAt", void 0);
exports.ClassEnrollment = ClassEnrollment = __decorate([
    (0, typeorm_1.Entity)('class_enrollments')
], ClassEnrollment);
//# sourceMappingURL=class-enrollment.entity.js.map