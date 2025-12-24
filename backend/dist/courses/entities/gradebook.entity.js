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
exports.Gradebook = exports.GradeType = void 0;
const typeorm_1 = require("typeorm");
const course_offering_entity_1 = require("./course-offering.entity");
const user_entity_1 = require("../../users/entities/user.entity");
var GradeType;
(function (GradeType) {
    GradeType["CONTINUOUS_FIRST"] = "continuous_first";
    GradeType["FINAL_FIRST"] = "final_first";
    GradeType["CONTINUOUS_SECOND"] = "continuous_second";
    GradeType["FINAL_SECOND"] = "final_second";
})(GradeType || (exports.GradeType = GradeType = {}));
let Gradebook = class Gradebook {
    id;
    courseOffering;
    courseOfferingId;
    student;
    studentId;
    type;
    score;
};
exports.Gradebook = Gradebook;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Gradebook.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_offering_entity_1.CourseOffering, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'courseOfferingId' }),
    __metadata("design:type", course_offering_entity_1.CourseOffering)
], Gradebook.prototype, "courseOffering", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Gradebook.prototype, "courseOfferingId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'studentId' }),
    __metadata("design:type", user_entity_1.User)
], Gradebook.prototype, "student", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Gradebook.prototype, "studentId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: GradeType,
    }),
    __metadata("design:type", String)
], Gradebook.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 4, scale: 2 }),
    __metadata("design:type", Number)
], Gradebook.prototype, "score", void 0);
exports.Gradebook = Gradebook = __decorate([
    (0, typeorm_1.Entity)('gradebook')
], Gradebook);
//# sourceMappingURL=gradebook.entity.js.map