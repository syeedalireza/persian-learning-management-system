import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { FileEntity } from './entities/file.entity';
export declare class FilesService {
    private configService;
    private fileRepository;
    private s3Client;
    private bucketName;
    private readonly logger;
    constructor(configService: ConfigService, fileRepository: Repository<FileEntity>);
    private ensureBucketExists;
    uploadFile(file: Express.Multer.File): Promise<FileEntity>;
    findAll(page?: number, limit?: number, search?: string): Promise<{
        data: FileEntity[];
        total: number;
        page: number;
        lastPage: number;
    }>;
    remove(id: string): Promise<FileEntity>;
}
