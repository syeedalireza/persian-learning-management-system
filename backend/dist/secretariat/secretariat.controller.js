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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecretariatController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const secretariat_service_1 = require("./secretariat.service");
const create_letter_dto_1 = require("./dto/create-letter.dto");
const update_letter_dto_1 = require("./dto/update-letter.dto");
const create_administrative_request_dto_1 = require("./dto/create-administrative-request.dto");
const update_administrative_request_status_dto_1 = require("./dto/update-administrative-request-status.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const role_enum_1 = require("../common/enums/role.enum");
let SecretariatController = class SecretariatController {
    secretariatService;
    constructor(secretariatService) {
        this.secretariatService = secretariatService;
    }
    create(createLetterDto, req) {
        return this.secretariatService.create(createLetterDto, req.user.userId);
    }
    getCartable(req) {
        return this.secretariatService.getCartable(req.user.userId);
    }
    refer(id, body, req) {
        return this.secretariatService.refer(id, req.user.userId, body.receiverUserId, body.actionType, body.paraph);
    }
    findAll(query) {
        return this.secretariatService.findAll(query);
    }
    findOne(id) {
        return this.secretariatService.findOne(id);
    }
    update(id, updateLetterDto) {
        return this.secretariatService.update(id, updateLetterDto);
    }
    remove(id) {
        return this.secretariatService.remove(id);
    }
    createTemplate(body) {
        return this.secretariatService.createTemplate(body);
    }
    findAllTemplates() {
        return this.secretariatService.findAllTemplates();
    }
    deleteTemplate(id) {
        return this.secretariatService.deleteTemplate(id);
    }
    addAttachment(id, file) {
        return this.secretariatService.addAttachment(id, file);
    }
    getAttachments(id) {
        return this.secretariatService.getAttachments(id);
    }
    createRequest(createRequestDto, req) {
        return this.secretariatService.createRequest(createRequestDto, req.user.userId);
    }
    findAllRequests(query, req) {
        const isStaff = req.user.roles?.includes(role_enum_1.Role.ADMIN) || req.user.roles?.includes(role_enum_1.Role.MANAGER);
        const userId = isStaff && !query.mine ? undefined : req.user.userId;
        return this.secretariatService.findAllRequests(query, userId);
    }
    updateRequestStatus(id, updateStatusDto) {
        return this.secretariatService.updateRequestStatus(id, updateStatusDto);
    }
};
exports.SecretariatController = SecretariatController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_letter_dto_1.CreateLetterDto, Object]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('cartable'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "getCartable", null);
__decorate([
    (0, common_1.Post)(':id/refer'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "refer", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_letter_dto_1.UpdateLetterDto]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)('templates'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "createTemplate", null);
__decorate([
    (0, common_1.Get)('templates'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER, role_enum_1.Role.TEACHER),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "findAllTemplates", null);
__decorate([
    (0, common_1.Delete)('templates/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "deleteTemplate", null);
__decorate([
    (0, common_1.Post)(':id/attachments'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.diskStorage)({
            destination: './uploads/letters',
            filename: (req, file, cb) => {
                const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
                return cb(null, `${randomName}${(0, path_1.extname)(file.originalname)}`);
            }
        })
    })),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "addAttachment", null);
__decorate([
    (0, common_1.Get)(':id/attachments'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "getAttachments", null);
__decorate([
    (0, common_1.Post)('requests'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_administrative_request_dto_1.CreateAdministrativeRequestDto, Object]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "createRequest", null);
__decorate([
    (0, common_1.Get)('requests'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER, role_enum_1.Role.TEACHER),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "findAllRequests", null);
__decorate([
    (0, common_1.Patch)('requests/:id/status'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN, role_enum_1.Role.MANAGER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_administrative_request_status_dto_1.UpdateAdministrativeRequestStatusDto]),
    __metadata("design:returntype", void 0)
], SecretariatController.prototype, "updateRequestStatus", null);
exports.SecretariatController = SecretariatController = __decorate([
    (0, common_1.Controller)('secretariat'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [secretariat_service_1.SecretariatService])
], SecretariatController);
//# sourceMappingURL=secretariat.controller.js.map