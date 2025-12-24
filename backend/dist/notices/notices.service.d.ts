import { Repository } from 'typeorm';
import { Notice } from './entities/notice.entity';
import { CreateNoticeDto } from './dto/create-notice.dto';
import { UpdateNoticeDto } from './dto/update-notice.dto';
import { User } from '../users/entities/user.entity';
export declare class NoticesService {
    private noticesRepository;
    constructor(noticesRepository: Repository<Notice>);
    create(createNoticeDto: CreateNoticeDto, user: User): Promise<Notice>;
    findAllPublic(): Promise<Notice[]>;
    findAll(): Promise<Notice[]>;
    findOne(id: number): Promise<Notice>;
    update(id: number, updateNoticeDto: UpdateNoticeDto): Promise<Notice>;
    remove(id: number): Promise<void>;
}
