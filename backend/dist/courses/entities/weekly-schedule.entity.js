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
exports.WeeklySchedule = void 0;
const typeorm_1 = require("typeorm");
const course_offering_entity_1 = require("./course-offering.entity");
const day_of_week_enum_1 = require("../../common/enums/day-of-week.enum");
let WeeklySchedule = class WeeklySchedule {
    id;
    courseOffering;
    courseOfferingId;
    dayOfWeek;
    timeSlot;
};
exports.WeeklySchedule = WeeklySchedule;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], WeeklySchedule.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_offering_entity_1.CourseOffering, (offering) => offering.weeklySchedules, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'courseOfferingId' }),
    __metadata("design:type", course_offering_entity_1.CourseOffering)
], WeeklySchedule.prototype, "courseOffering", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], WeeklySchedule.prototype, "courseOfferingId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: day_of_week_enum_1.DayOfWeek,
    }),
    __metadata("design:type", String)
], WeeklySchedule.prototype, "dayOfWeek", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], WeeklySchedule.prototype, "timeSlot", void 0);
exports.WeeklySchedule = WeeklySchedule = __decorate([
    (0, typeorm_1.Entity)('weekly_schedules')
], WeeklySchedule);
//# sourceMappingURL=weekly-schedule.entity.js.map