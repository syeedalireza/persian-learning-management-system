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
exports.LetterAttachment = void 0;
const typeorm_1 = require("typeorm");
const letter_entity_1 = require("./letter.entity");
let LetterAttachment = class LetterAttachment {
    id;
    originalName;
    filePath;
    mimeType;
    size;
    letter;
    letterId;
};
exports.LetterAttachment = LetterAttachment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], LetterAttachment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LetterAttachment.prototype, "originalName", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LetterAttachment.prototype, "filePath", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LetterAttachment.prototype, "mimeType", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], LetterAttachment.prototype, "size", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => letter_entity_1.Letter, letter => letter.attachments, { onDelete: 'CASCADE' }),
    __metadata("design:type", letter_entity_1.Letter)
], LetterAttachment.prototype, "letter", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LetterAttachment.prototype, "letterId", void 0);
exports.LetterAttachment = LetterAttachment = __decorate([
    (0, typeorm_1.Entity)('letter_attachments')
], LetterAttachment);
//# sourceMappingURL=letter-attachment.entity.js.map