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
exports.NoticesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notice_entity_1 = require("./entities/notice.entity");
let NoticesService = class NoticesService {
    noticesRepository;
    constructor(noticesRepository) {
        this.noticesRepository = noticesRepository;
    }
    async create(createNoticeDto, user) {
        const notice = this.noticesRepository.create({
            ...createNoticeDto,
            author: user,
        });
        return this.noticesRepository.save(notice);
    }
    async findAllPublic() {
        const now = new Date();
        return this.noticesRepository.createQueryBuilder('notice')
            .where('notice.isVisible = :isVisible', { isVisible: true })
            .andWhere('(notice.startDate IS NULL OR notice.startDate <= :now)', { now })
            .andWhere('(notice.endDate IS NULL OR notice.endDate >= :now)', { now })
            .orderBy('notice.priority', 'DESC')
            .addOrderBy('notice.createdAt', 'DESC')
            .getMany();
    }
    async findAll() {
        return this.noticesRepository.find({
            order: { priority: 'DESC', createdAt: 'DESC' },
            relations: ['author'],
        });
    }
    async findOne(id) {
        const notice = await this.noticesRepository.findOne({ where: { id }, relations: ['author'] });
        if (!notice) {
            throw new common_1.NotFoundException(`Notice with ID ${id} not found`);
        }
        return notice;
    }
    async update(id, updateNoticeDto) {
        const notice = await this.findOne(id);
        Object.assign(notice, updateNoticeDto);
        return this.noticesRepository.save(notice);
    }
    async remove(id) {
        const result = await this.noticesRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`Notice with ID ${id} not found`);
        }
    }
};
exports.NoticesService = NoticesService;
exports.NoticesService = NoticesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notice_entity_1.Notice)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NoticesService);
//# sourceMappingURL=notices.service.js.map