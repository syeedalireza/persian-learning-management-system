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
exports.LetterWorkflow = exports.WorkflowActionType = void 0;
const typeorm_1 = require("typeorm");
const letter_entity_1 = require("./letter.entity");
const user_entity_1 = require("../../users/entities/user.entity");
var WorkflowActionType;
(function (WorkflowActionType) {
    WorkflowActionType["ACTION"] = "ACTION";
    WorkflowActionType["INFO"] = "INFO";
    WorkflowActionType["SIGN"] = "SIGN";
})(WorkflowActionType || (exports.WorkflowActionType = WorkflowActionType = {}));
let LetterWorkflow = class LetterWorkflow {
    id;
    letter;
    letterId;
    senderUser;
    senderUserId;
    receiverUser;
    receiverUserId;
    actionType;
    paraph;
    sentAt;
    viewedAt;
    actionReport;
};
exports.LetterWorkflow = LetterWorkflow;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], LetterWorkflow.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => letter_entity_1.Letter, (letter) => letter.workflows, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'letterId' }),
    __metadata("design:type", letter_entity_1.Letter)
], LetterWorkflow.prototype, "letter", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LetterWorkflow.prototype, "letterId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'senderUserId' }),
    __metadata("design:type", user_entity_1.User)
], LetterWorkflow.prototype, "senderUser", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], LetterWorkflow.prototype, "senderUserId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'receiverUserId' }),
    __metadata("design:type", user_entity_1.User)
], LetterWorkflow.prototype, "receiverUser", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], LetterWorkflow.prototype, "receiverUserId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: WorkflowActionType,
        default: WorkflowActionType.ACTION,
    }),
    __metadata("design:type", String)
], LetterWorkflow.prototype, "actionType", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, type: 'text' }),
    __metadata("design:type", String)
], LetterWorkflow.prototype, "paraph", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], LetterWorkflow.prototype, "sentAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], LetterWorkflow.prototype, "viewedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], LetterWorkflow.prototype, "actionReport", void 0);
exports.LetterWorkflow = LetterWorkflow = __decorate([
    (0, typeorm_1.Entity)('letter_workflows')
], LetterWorkflow);
//# sourceMappingURL=letter-workflow.entity.js.map