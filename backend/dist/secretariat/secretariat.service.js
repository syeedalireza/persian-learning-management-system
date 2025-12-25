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
exports.SecretariatService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const letter_entity_1 = require("./entities/letter.entity");
const indicator_book_entity_1 = require("./entities/indicator-book.entity");
const letter_relation_entity_1 = require("./entities/letter-relation.entity");
const letter_workflow_entity_1 = require("./entities/letter-workflow.entity");
const administrative_request_entity_1 = require("./entities/administrative-request.entity");
const letter_attachment_entity_1 = require("./entities/letter-attachment.entity");
const letter_template_entity_1 = require("./entities/letter-template.entity");
let SecretariatService = class SecretariatService {
    letterRepository;
    indicatorBookRepository;
    letterRelationRepository;
    letterWorkflowRepository;
    adminRequestRepository;
    letterTemplateRepository;
    letterAttachmentRepository;
    dataSource;
    constructor(letterRepository, indicatorBookRepository, letterRelationRepository, letterWorkflowRepository, adminRequestRepository, letterTemplateRepository, letterAttachmentRepository, dataSource) {
        this.letterRepository = letterRepository;
        this.indicatorBookRepository = indicatorBookRepository;
        this.letterRelationRepository = letterRelationRepository;
        this.letterWorkflowRepository = letterWorkflowRepository;
        this.adminRequestRepository = adminRequestRepository;
        this.letterTemplateRepository = letterTemplateRepository;
        this.letterAttachmentRepository = letterAttachmentRepository;
        this.dataSource = dataSource;
    }
    async create(createLetterDto, userId) {
        return this.dataSource.transaction(async (manager) => {
            const letterNumber = await this.generateLetterNumber(createLetterDto.type, manager);
            const letter = manager.create(letter_entity_1.Letter, {
                ...createLetterDto,
                indicatorNumber: letterNumber,
                indicatorDate: new Date(),
                createdById: userId,
                receivedAt: createLetterDto.type === letter_entity_1.LetterType.INCOMING ? new Date() : null,
                sentAt: createLetterDto.type === letter_entity_1.LetterType.OUTGOING ? new Date() : null,
            });
            const savedLetter = await manager.save(letter_entity_1.Letter, letter);
            if (createLetterDto.parentLetterId && createLetterDto.relationType) {
                const parentLetter = await manager.findOne(letter_entity_1.Letter, { where: { id: createLetterDto.parentLetterId } });
                if (!parentLetter) {
                    throw new common_1.NotFoundException('Parent letter not found');
                }
                const relation = manager.create(letter_relation_entity_1.LetterRelation, {
                    parentLetter: parentLetter,
                    childLetter: savedLetter,
                    relationType: createLetterDto.relationType,
                });
                await manager.save(letter_relation_entity_1.LetterRelation, relation);
            }
            return savedLetter;
        });
    }
    async createTemplate(createTemplateDto) {
        const template = this.letterTemplateRepository.create(createTemplateDto);
        return this.letterTemplateRepository.save(template);
    }
    async findAllTemplates() {
        return this.letterTemplateRepository.find();
    }
    async deleteTemplate(id) {
        return this.letterTemplateRepository.delete(id);
    }
    async addAttachment(letterId, file) {
        const letter = await this.letterRepository.findOne({ where: { id: letterId } });
        if (!letter)
            throw new common_1.NotFoundException('Letter not found');
        const attachment = this.letterAttachmentRepository.create({
            letterId,
            originalName: file.originalname,
            filePath: file.path,
            mimeType: file.mimetype,
            size: file.size
        });
        return this.letterAttachmentRepository.save(attachment);
    }
    async getAttachments(letterId) {
        return this.letterAttachmentRepository.find({ where: { letterId } });
    }
    async findAll(query) {
        const where = {};
        if (query.type)
            where.type = query.type;
        if (query.status)
            where.status = query.status;
        if (query.confidentiality)
            where.confidentiality = query.confidentiality;
        if (query.search) {
            where.subject = (0, typeorm_2.Like)(`%${query.search}%`);
        }
        return this.letterRepository.find({
            where,
            order: { createdAt: 'DESC' },
            relations: ['createdBy', 'workflows'],
        });
    }
    async findOne(id) {
        const letter = await this.letterRepository.findOne({
            where: { id },
            relations: ['createdBy', 'workflows', 'workflows.senderUser', 'workflows.receiverUser'],
        });
        if (!letter) {
            throw new common_1.NotFoundException(`Letter with ID ${id} not found`);
        }
        const relations = await this.letterRelationRepository.find({
            where: [
                { parentLetterId: id },
                { childLetterId: id }
            ],
            relations: ['parentLetter', 'childLetter'],
        });
        return { ...letter, relations };
    }
    async update(id, updateLetterDto) {
        const letter = await this.letterRepository.findOne({ where: { id } });
        if (!letter)
            throw new common_1.NotFoundException(`Letter ${id} not found`);
        Object.assign(letter, updateLetterDto);
        return this.letterRepository.save(letter);
    }
    async remove(id) {
        const letter = await this.letterRepository.findOne({ where: { id } });
        if (!letter)
            throw new common_1.NotFoundException(`Letter ${id} not found`);
        return this.letterRepository.remove(letter);
    }
    async refer(letterId, senderUserId, receiverUserId, actionType, paraph) {
        const letter = await this.letterRepository.findOne({ where: { id: letterId } });
        if (!letter)
            throw new common_1.NotFoundException('Letter not found');
        const workflow = this.letterWorkflowRepository.create({
            letterId,
            senderUserId,
            receiverUserId,
            actionType,
            paraph,
            sentAt: new Date(),
        });
        return this.letterWorkflowRepository.save(workflow);
    }
    async getCartable(userId) {
        return this.letterWorkflowRepository.find({
            where: { receiverUserId: userId },
            relations: ['letter', 'senderUser'],
            order: { sentAt: 'DESC' }
        });
    }
    async createRequest(createRequestDto, userId) {
        const request = this.adminRequestRepository.create({
            ...createRequestDto,
            requesterId: userId,
        });
        return this.adminRequestRepository.save(request);
    }
    async findAllRequests(query, userId) {
        const where = {};
        if (userId)
            where.requesterId = userId;
        if (query.status)
            where.status = query.status;
        if (query.type)
            where.type = query.type;
        return this.adminRequestRepository.find({
            where,
            relations: ['requester'],
            order: { createdAt: 'DESC' }
        });
    }
    async updateRequestStatus(id, updateStatusDto) {
        const request = await this.adminRequestRepository.findOne({ where: { id } });
        if (!request)
            throw new common_1.NotFoundException(`Request ${id} not found`);
        request.status = updateStatusDto.status;
        return this.adminRequestRepository.save(request);
    }
    async generateLetterNumber(type, manager) {
        const currentYear = 1403;
        let category = 'INT';
        if (type === letter_entity_1.LetterType.INCOMING)
            category = 'IN';
        else if (type === letter_entity_1.LetterType.OUTGOING)
            category = 'OUT';
        let book = await manager.findOne(indicator_book_entity_1.IndicatorBook, {
            where: { year: currentYear, category: category },
            lock: { mode: 'pessimistic_write' }
        });
        if (!book) {
            book = manager.create(indicator_book_entity_1.IndicatorBook, {
                year: currentYear,
                category: category,
                lastNumber: 0,
                format: '{year}/{typeCode}/{number}'
            });
            await manager.save(indicator_book_entity_1.IndicatorBook, book);
        }
        book.lastNumber += 1;
        await manager.save(indicator_book_entity_1.IndicatorBook, book);
        return book.format
            .replace('{year}', book.year.toString())
            .replace('{typeCode}', category)
            .replace('{number}', book.lastNumber.toString());
    }
};
exports.SecretariatService = SecretariatService;
exports.SecretariatService = SecretariatService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(letter_entity_1.Letter)),
    __param(1, (0, typeorm_1.InjectRepository)(indicator_book_entity_1.IndicatorBook)),
    __param(2, (0, typeorm_1.InjectRepository)(letter_relation_entity_1.LetterRelation)),
    __param(3, (0, typeorm_1.InjectRepository)(letter_workflow_entity_1.LetterWorkflow)),
    __param(4, (0, typeorm_1.InjectRepository)(administrative_request_entity_1.AdministrativeRequest)),
    __param(5, (0, typeorm_1.InjectRepository)(letter_template_entity_1.LetterTemplate)),
    __param(6, (0, typeorm_1.InjectRepository)(letter_attachment_entity_1.LetterAttachment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], SecretariatService);
//# sourceMappingURL=secretariat.service.js.map