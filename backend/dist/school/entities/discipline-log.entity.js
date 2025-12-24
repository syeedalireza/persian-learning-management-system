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
exports.DisciplineLog = exports.DisciplineType = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
var DisciplineType;
(function (DisciplineType) {
    DisciplineType["ABSENCE"] = "absence";
    DisciplineType["DELAY"] = "delay";
    DisciplineType["BEHAVIORAL"] = "behavioral";
    DisciplineType["OTHER"] = "other";
})(DisciplineType || (exports.DisciplineType = DisciplineType = {}));
let DisciplineLog = class DisciplineLog {
    id;
    student;
    studentId;
    date;
    type;
    isAuthorized;
    description;
    scoreDeduction;
    createdAt;
};
exports.DisciplineLog = DisciplineLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DisciplineLog.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'studentId' }),
    __metadata("design:type", user_entity_1.User)
], DisciplineLog.prototype, "student", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], DisciplineLog.prototype, "studentId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date' }),
    __metadata("design:type", Date)
], DisciplineLog.prototype, "date", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: DisciplineType,
    }),
    __metadata("design:type", String)
], DisciplineLog.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], DisciplineLog.prototype, "isAuthorized", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], DisciplineLog.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 4, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], DisciplineLog.prototype, "scoreDeduction", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], DisciplineLog.prototype, "createdAt", void 0);
exports.DisciplineLog = DisciplineLog = __decorate([
    (0, typeorm_1.Entity)('discipline_logs')
], DisciplineLog);
//# sourceMappingURL=discipline-log.entity.js.map