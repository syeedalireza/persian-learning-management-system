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
exports.IndicatorBook = void 0;
const typeorm_1 = require("typeorm");
let IndicatorBook = class IndicatorBook {
    id;
    year;
    category;
    lastNumber;
    format;
};
exports.IndicatorBook = IndicatorBook;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], IndicatorBook.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], IndicatorBook.prototype, "year", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'GENERAL' }),
    __metadata("design:type", String)
], IndicatorBook.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], IndicatorBook.prototype, "lastNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: '{year}/{typeCode}/{number}' }),
    __metadata("design:type", String)
], IndicatorBook.prototype, "format", void 0);
exports.IndicatorBook = IndicatorBook = __decorate([
    (0, typeorm_1.Entity)('indicator_books'),
    (0, typeorm_1.Unique)(['year', 'category'])
], IndicatorBook);
//# sourceMappingURL=indicator-book.entity.js.map