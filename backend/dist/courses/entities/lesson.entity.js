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
exports.Lesson = exports.LessonType = void 0;
const typeorm_1 = require("typeorm");
const section_entity_1 = require("./section.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const grade_level_entity_1 = require("../../school/entities/grade-level.entity");
const classroom_entity_1 = require("../../school/entities/classroom.entity");
var LessonType;
(function (LessonType) {
    LessonType["VIDEO"] = "video";
    LessonType["QUIZ"] = "quiz";
    LessonType["ARTICLE"] = "article";
})(LessonType || (exports.LessonType = LessonType = {}));
let Lesson = class Lesson {
    id;
    title;
    description;
    type;
    contentUrl;
    textContent;
    durationMinutes;
    isFreePreview;
    order;
    section;
    gradeLevel;
    teacher;
    classroom;
    createdAt;
    updatedAt;
};
exports.Lesson = Lesson;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Lesson.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Lesson.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Lesson.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: LessonType,
        default: LessonType.VIDEO,
    }),
    __metadata("design:type", String)
], Lesson.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Lesson.prototype, "contentUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Lesson.prototype, "textContent", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], Lesson.prototype, "durationMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Lesson.prototype, "isFreePreview", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], Lesson.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => section_entity_1.Section, (section) => section.lessons, { nullable: true, onDelete: 'SET NULL' }),
    __metadata("design:type", section_entity_1.Section)
], Lesson.prototype, "section", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => grade_level_entity_1.GradeLevel, { nullable: true, eager: true }),
    __metadata("design:type", grade_level_entity_1.GradeLevel)
], Lesson.prototype, "gradeLevel", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, eager: true }),
    __metadata("design:type", user_entity_1.User)
], Lesson.prototype, "teacher", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => classroom_entity_1.Classroom, { nullable: true, eager: true }),
    __metadata("design:type", classroom_entity_1.Classroom)
], Lesson.prototype, "classroom", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Lesson.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Lesson.prototype, "updatedAt", void 0);
exports.Lesson = Lesson = __decorate([
    (0, typeorm_1.Entity)('lessons')
], Lesson);
//# sourceMappingURL=lesson.entity.js.map