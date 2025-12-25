import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notice } from './entities/notice.entity';
import { CreateNoticeDto } from './dto/create-notice.dto';
import { UpdateNoticeDto } from './dto/update-notice.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class NoticesService {
  constructor(
    @InjectRepository(Notice)
    private noticesRepository: Repository<Notice>,
  ) {}

  async create(createNoticeDto: CreateNoticeDto, user: User): Promise<Notice> {
    const notice = this.noticesRepository.create({
      ...createNoticeDto,
      author: user,
    });
    return this.noticesRepository.save(notice);
  }

  async findAllPublic(): Promise<Notice[]> {
    const now = new Date();
    return this.noticesRepository.createQueryBuilder('notice')
      .where('notice.isVisible = :isVisible', { isVisible: true })
      .andWhere('(notice.startDate IS NULL OR notice.startDate <= :now)', { now })
      .andWhere('(notice.endDate IS NULL OR notice.endDate >= :now)', { now })
      .orderBy('notice.priority', 'DESC')
      .addOrderBy('notice.createdAt', 'DESC')
      .getMany();
  }

  async findAll(): Promise<Notice[]> {
    return this.noticesRepository.find({
      order: { priority: 'DESC', createdAt: 'DESC' },
      relations: ['author'],
    });
  }

  async findOne(id: number): Promise<Notice> {
    const notice = await this.noticesRepository.findOne({ where: { id }, relations: ['author'] });
    if (!notice) {
      throw new NotFoundException(`Notice with ID ${id} not found`);
    }
    return notice;
  }

  async update(id: number, updateNoticeDto: UpdateNoticeDto): Promise<Notice> {
    const notice = await this.findOne(id);
    Object.assign(notice, updateNoticeDto);
    return this.noticesRepository.save(notice);
  }

  async remove(id: number): Promise<void> {
    const result = await this.noticesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Notice with ID ${id} not found`);
    }
  }
}
