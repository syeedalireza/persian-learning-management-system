"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecretariatModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const secretariat_service_1 = require("./secretariat.service");
const secretariat_controller_1 = require("./secretariat.controller");
const letter_entity_1 = require("./entities/letter.entity");
const letter_relation_entity_1 = require("./entities/letter-relation.entity");
const letter_workflow_entity_1 = require("./entities/letter-workflow.entity");
const indicator_book_entity_1 = require("./entities/indicator-book.entity");
const administrative_request_entity_1 = require("./entities/administrative-request.entity");
const letter_attachment_entity_1 = require("./entities/letter-attachment.entity");
const letter_template_entity_1 = require("./entities/letter-template.entity");
let SecretariatModule = class SecretariatModule {
};
exports.SecretariatModule = SecretariatModule;
exports.SecretariatModule = SecretariatModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                letter_entity_1.Letter,
                letter_relation_entity_1.LetterRelation,
                letter_workflow_entity_1.LetterWorkflow,
                indicator_book_entity_1.IndicatorBook,
                administrative_request_entity_1.AdministrativeRequest,
                letter_attachment_entity_1.LetterAttachment,
                letter_template_entity_1.LetterTemplate,
            ]),
        ],
        controllers: [secretariat_controller_1.SecretariatController],
        providers: [secretariat_service_1.SecretariatService],
        exports: [secretariat_service_1.SecretariatService],
    })
], SecretariatModule);
//# sourceMappingURL=secretariat.module.js.map