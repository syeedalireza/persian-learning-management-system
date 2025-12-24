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
exports.LetterRelation = exports.RelationType = void 0;
const typeorm_1 = require("typeorm");
const letter_entity_1 = require("./letter.entity");
var RelationType;
(function (RelationType) {
    RelationType["REPLY"] = "REPLY";
    RelationType["FOLLOW_UP"] = "FOLLOW_UP";
    RelationType["REFERENCE"] = "REFERENCE";
})(RelationType || (exports.RelationType = RelationType = {}));
let LetterRelation = class LetterRelation {
    id;
    parentLetter;
    parentLetterId;
    childLetter;
    childLetterId;
    relationType;
};
exports.LetterRelation = LetterRelation;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], LetterRelation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => letter_entity_1.Letter, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'parentLetterId' }),
    __metadata("design:type", letter_entity_1.Letter)
], LetterRelation.prototype, "parentLetter", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LetterRelation.prototype, "parentLetterId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => letter_entity_1.Letter, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'childLetterId' }),
    __metadata("design:type", letter_entity_1.Letter)
], LetterRelation.prototype, "childLetter", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LetterRelation.prototype, "childLetterId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: RelationType,
    }),
    __metadata("design:type", String)
], LetterRelation.prototype, "relationType", void 0);
exports.LetterRelation = LetterRelation = __decorate([
    (0, typeorm_1.Entity)('letter_relations')
], LetterRelation);
//# sourceMappingURL=letter-relation.entity.js.map