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
exports.Letter = exports.LetterConfidentiality = exports.LetterPriority = exports.LetterStatus = exports.LetterType = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const letter_workflow_entity_1 = require("./letter-workflow.entity");
const letter_attachment_entity_1 = require("./letter-attachment.entity");
var LetterType;
(function (LetterType) {
    LetterType["INCOMING"] = "INCOMING";
    LetterType["OUTGOING"] = "OUTGOING";
    LetterType["INTERNAL"] = "INTERNAL";
})(LetterType || (exports.LetterType = LetterType = {}));
var LetterStatus;
(function (LetterStatus) {
    LetterStatus["DRAFT"] = "DRAFT";
    LetterStatus["FINALIZED"] = "FINALIZED";
    LetterStatus["ARCHIVED"] = "ARCHIVED";
})(LetterStatus || (exports.LetterStatus = LetterStatus = {}));
var LetterPriority;
(function (LetterPriority) {
    LetterPriority["NORMAL"] = "NORMAL";
    LetterPriority["URGENT"] = "URGENT";
    LetterPriority["IMMEDIATE"] = "IMMEDIATE";
})(LetterPriority || (exports.LetterPriority = LetterPriority = {}));
var LetterConfidentiality;
(function (LetterConfidentiality) {
    LetterConfidentiality["NORMAL"] = "NORMAL";
    LetterConfidentiality["CONFIDENTIAL"] = "CONFIDENTIAL";
    LetterConfidentiality["SECRET"] = "SECRET";
})(LetterConfidentiality || (exports.LetterConfidentiality = LetterConfidentiality = {}));
let Letter = class Letter {
    id;
    indicatorNumber;
    indicatorDate;
    type;
    subject;
    senderName;
    receiverName;
    body;
    status;
    priority;
    confidentiality;
    attachmentPath;
    isOfficial;
    headerType;
    createdBy;
    createdById;
    workflows;
    attachments;
    createdAt;
    updatedAt;
};
exports.Letter = Letter;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Letter.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, nullable: true }),
    __metadata("design:type", String)
], Letter.prototype, "indicatorNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Letter.prototype, "indicatorDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: LetterType,
        default: LetterType.INTERNAL,
    }),
    __metadata("design:type", String)
], Letter.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Letter.prototype, "subject", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Letter.prototype, "senderName", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Letter.prototype, "receiverName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Letter.prototype, "body", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: LetterStatus,
        default: LetterStatus.DRAFT,
    }),
    __metadata("design:type", String)
], Letter.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: LetterPriority,
        default: LetterPriority.NORMAL,
    }),
    __metadata("design:type", String)
], Letter.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: LetterConfidentiality,
        default: LetterConfidentiality.NORMAL,
    }),
    __metadata("design:type", String)
], Letter.prototype, "confidentiality", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Letter.prototype, "attachmentPath", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Letter.prototype, "isOfficial", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Letter.prototype, "headerType", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'createdById' }),
    __metadata("design:type", user_entity_1.User)
], Letter.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Letter.prototype, "createdById", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => letter_workflow_entity_1.LetterWorkflow, (workflow) => workflow.letter),
    __metadata("design:type", Array)
], Letter.prototype, "workflows", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => letter_attachment_entity_1.LetterAttachment, (attachment) => attachment.letter, { cascade: true }),
    __metadata("design:type", Array)
], Letter.prototype, "attachments", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Letter.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Letter.prototype, "updatedAt", void 0);
exports.Letter = Letter = __decorate([
    (0, typeorm_1.Entity)('letters')
], Letter);
//# sourceMappingURL=letter.entity.js.map