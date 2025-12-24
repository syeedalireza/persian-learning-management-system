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
exports.PhysicalLocation = void 0;
const typeorm_1 = require("typeorm");
const document_entity_1 = require("./document.entity");
let PhysicalLocation = class PhysicalLocation {
    id;
    title;
    cabinet;
    shelf;
    box;
    documents;
};
exports.PhysicalLocation = PhysicalLocation;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PhysicalLocation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], PhysicalLocation.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], PhysicalLocation.prototype, "cabinet", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], PhysicalLocation.prototype, "shelf", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], PhysicalLocation.prototype, "box", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => document_entity_1.Document, (document) => document.physicalLocation),
    __metadata("design:type", Array)
], PhysicalLocation.prototype, "documents", void 0);
exports.PhysicalLocation = PhysicalLocation = __decorate([
    (0, typeorm_1.Entity)('physical_locations')
], PhysicalLocation);
//# sourceMappingURL=physical-location.entity.js.map