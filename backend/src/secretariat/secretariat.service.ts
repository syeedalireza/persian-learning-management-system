import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, DataSource, EntityManager } from 'typeorm';
import { Letter, LetterType, LetterStatus } from './entities/letter.entity';
import { CreateLetterDto } from './dto/create-letter.dto';
import { UpdateLetterDto } from './dto/update-letter.dto';
import { IndicatorBook } from './entities/indicator-book.entity';
import { LetterRelation } from './entities/letter-relation.entity';
import { LetterWorkflow, WorkflowActionType } from './entities/letter-workflow.entity';
import { AdministrativeRequest, RequestStatus } from './entities/administrative-request.entity';
import { CreateAdministrativeRequestDto } from './dto/create-administrative-request.dto';
import { UpdateAdministrativeRequestStatusDto } from './dto/update-administrative-request-status.dto';

import { LetterAttachment } from './entities/letter-attachment.entity';
import { LetterTemplate } from './entities/letter-template.entity';

@Injectable()
export class SecretariatService {
  constructor(
    @InjectRepository(Letter)
    private readonly letterRepository: Repository<Letter>,
    @InjectRepository(IndicatorBook)
    private readonly indicatorBookRepository: Repository<IndicatorBook>,
    @InjectRepository(LetterRelation)
    private readonly letterRelationRepository: Repository<LetterRelation>,
    @InjectRepository(LetterWorkflow)
    private readonly letterWorkflowRepository: Repository<LetterWorkflow>,
    @InjectRepository(AdministrativeRequest)
    private readonly adminRequestRepository: Repository<AdministrativeRequest>,
    @InjectRepository(LetterTemplate)
    private readonly letterTemplateRepository: Repository<LetterTemplate>,
    @InjectRepository(LetterAttachment)
    private readonly letterAttachmentRepository: Repository<LetterAttachment>,
    private readonly dataSource: DataSource,
  ) {}

  // --- Letter Management ---

  async create(createLetterDto: CreateLetterDto, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      // 1. Generate Letter Number
      const letterNumber = await this.generateLetterNumber(createLetterDto.type, manager);

      // 2. Create Letter
      const letter = manager.create(Letter, {
        ...createLetterDto,
        indicatorNumber: letterNumber,
        indicatorDate: new Date(),
        createdById: userId,
        receivedAt: createLetterDto.type === LetterType.INCOMING ? new Date() : null,
        sentAt: createLetterDto.type === LetterType.OUTGOING ? new Date() : null,
      });

      const savedLetter = await manager.save(Letter, letter);

      // 3. Handle Relation (if any)
      if (createLetterDto.parentLetterId && createLetterDto.relationType) {
        const parentLetter = await manager.findOne(Letter, { where: { id: createLetterDto.parentLetterId } });
        if (!parentLetter) {
          throw new NotFoundException('Parent letter not found');
        }
        const relation = manager.create(LetterRelation, {
          parentLetter: parentLetter,
          childLetter: savedLetter,
          relationType: createLetterDto.relationType,
        });
        await manager.save(LetterRelation, relation);
      }
      
      return savedLetter;
    });
  }

  // --- Templates ---

  async createTemplate(createTemplateDto: { title: string; body: string; category?: string }) {
    const template = this.letterTemplateRepository.create(createTemplateDto);
    return this.letterTemplateRepository.save(template);
  }

  async findAllTemplates() {
    return this.letterTemplateRepository.find();
  }

  async deleteTemplate(id: string) {
    return this.letterTemplateRepository.delete(id);
  }

  // --- Attachments ---

  async addAttachment(letterId: string, file: Express.Multer.File) {
      const letter = await this.letterRepository.findOne({ where: { id: letterId } });
      if (!letter) throw new NotFoundException('Letter not found');

      const attachment = this.letterAttachmentRepository.create({
          letterId,
          originalName: file.originalname,
          filePath: file.path, 
          mimeType: file.mimetype,
          size: file.size
      });

      return this.letterAttachmentRepository.save(attachment);
  }

  async getAttachments(letterId: string) {
      return this.letterAttachmentRepository.find({ where: { letterId } });
  }

  async findAll(query: any) {
    const where: any = {};
    
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;
    if (query.confidentiality) where.confidentiality = query.confidentiality;
    if (query.search) {
        where.subject = Like(`%${query.search}%`);
    }

    return this.letterRepository.find({
      where,
      order: { createdAt: 'DESC' },
      relations: ['createdBy', 'workflows'],
    });
  }

  async findOne(id: string) {
    const letter = await this.letterRepository.findOne({
      where: { id },
      relations: ['createdBy', 'workflows', 'workflows.senderUser', 'workflows.receiverUser'],
    });

    if (!letter) {
      throw new NotFoundException(`Letter with ID ${id} not found`);
    }

    // Load relations (parent/child)
    const relations = await this.letterRelationRepository.find({
      where: [
        { parentLetterId: id },
        { childLetterId: id }
      ],
      relations: ['parentLetter', 'childLetter'],
    });

    return { ...letter, relations };
  }

  async update(id: string, updateLetterDto: UpdateLetterDto) {
    const letter = await this.letterRepository.findOne({ where: { id } }); // Avoid using this.findOne to prevent recursion/excessive loading
    if (!letter) throw new NotFoundException(`Letter ${id} not found`);
    
    Object.assign(letter, updateLetterDto);
    return this.letterRepository.save(letter);
  }

  async remove(id: string) {
    const letter = await this.letterRepository.findOne({ where: { id } });
    if (!letter) throw new NotFoundException(`Letter ${id} not found`);
    return this.letterRepository.remove(letter);
  }

  // --- Workflow / Cartable ---

  async refer(letterId: string, senderUserId: string, receiverUserId: string, actionType: WorkflowActionType, paraph: string) {
    const letter = await this.letterRepository.findOne({ where: { id: letterId } });
    if (!letter) throw new NotFoundException('Letter not found');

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
  
  async getCartable(userId: string) {
      // Find workflows where user is receiver and not viewed? Or just all inbox?
      // Usually cartable shows items pending action.
      return this.letterWorkflowRepository.find({
          where: { receiverUserId: userId },
          relations: ['letter', 'senderUser'],
          order: { sentAt: 'DESC' }
      });
  }

  // --- Administrative Requests ---

  async createRequest(createRequestDto: CreateAdministrativeRequestDto, userId: string) {
      const request = this.adminRequestRepository.create({
          ...createRequestDto,
          requesterId: userId,
      });
      return this.adminRequestRepository.save(request);
  }

  async findAllRequests(query: any, userId?: string) {
      const where: any = {};
      if (userId) where.requesterId = userId;
      if (query.status) where.status = query.status;
      if (query.type) where.type = query.type;

      return this.adminRequestRepository.find({
          where,
          relations: ['requester'],
          order: { createdAt: 'DESC' }
      });
  }

  async updateRequestStatus(id: string, updateStatusDto: UpdateAdministrativeRequestStatusDto) {
      const request = await this.adminRequestRepository.findOne({ where: { id } });
      if (!request) throw new NotFoundException(`Request ${id} not found`);

      request.status = updateStatusDto.status;
      return this.adminRequestRepository.save(request);
  }

  // --- Helpers ---

  private async generateLetterNumber(type: LetterType, manager: EntityManager): Promise<string> {
    // Atomic increment using pessimistic lock
    const currentYear = 1403; // In real app, convert Gregorian to Jalali year
    
    // Determine category based on type or use type directly
    let category = 'INT';
    if (type === LetterType.INCOMING) category = 'IN';
    else if (type === LetterType.OUTGOING) category = 'OUT';

    let book = await manager.findOne(IndicatorBook, { 
        where: { year: currentYear, category: category },
        lock: { mode: 'pessimistic_write' }
    });

    if (!book) {
      book = manager.create(IndicatorBook, {
        year: currentYear,
        category: category,
        lastNumber: 0,
        format: '{year}/{typeCode}/{number}'
      });
      await manager.save(IndicatorBook, book);
    }

    book.lastNumber += 1;
    await manager.save(IndicatorBook, book);

    return book.format
      .replace('{year}', book.year.toString())
      .replace('{typeCode}', category)
      .replace('{number}', book.lastNumber.toString());
  }
}
