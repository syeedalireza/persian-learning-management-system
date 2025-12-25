import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import { FileEntity } from './entities/file.entity';

@Injectable()
export class FilesService {
    private s3Client: S3Client;
    private bucketName: string;
    private readonly logger = new Logger(FilesService.name);

    constructor(
        private configService: ConfigService,
        @InjectRepository(FileEntity)
        private fileRepository: Repository<FileEntity>,
    ) {
        this.bucketName = this.configService.get<string>('MINIO_BUCKET') || 'lms-files';

        const endpoint = this.configService.get<string>('MINIO_ENDPOINT') || 'localhost';
        const port = this.configService.get<string>('MINIO_PORT') || '9000';
        const useSSL = this.configService.get<string>('MINIO_USE_SSL') === 'true';
        const accessKeyId = this.configService.get<string>('MINIO_ACCESS_KEY') || 'minioadmin';
        const secretAccessKey = this.configService.get<string>('MINIO_SECRET_KEY') || 'minioadmin';

        // When running in docker, endpoint should be just the hostname 'minio'
        // But AWS SDK expects a full URL if it's not a standard AWS region.
        // We construct the URL.
        const url = `http${useSSL ? 's' : ''}://${endpoint}:${port}`;

        this.s3Client = new S3Client({
            region: 'us-east-1', // MinIO doesn't care, but SDK needs it
            endpoint: url,
            forcePathStyle: true, // Required for MinIO
            credentials: {
                accessKeyId,
                secretAccessKey,
            },
        });

        this.ensureBucketExists();
    }

    private async ensureBucketExists() {
        try {
            this.logger.log(`FilesService initialized for bucket: ${this.bucketName}`);
        } catch (e) {
            this.logger.error(e);
        }
    }

    async uploadFile(file: Express.Multer.File): Promise<FileEntity> {
        const fileExtension = file.originalname.split('.').pop();
        const fileName = `${uuidv4()}.${fileExtension}`;

        await this.s3Client.send(
            new PutObjectCommand({
                Bucket: this.bucketName,
                Key: fileName,
                Body: file.buffer,
                ContentType: file.mimetype,
            }),
        );

        // Return the URL.
        const publicUrl = this.configService.get<string>('MINIO_PUBLIC_URL') || 'http://localhost:9000';
        const url = `${publicUrl}/${this.bucketName}/${fileName}`;

        const newFile = this.fileRepository.create({
            filename: file.originalname,
            key: fileName,
            url: url,
            mimetype: file.mimetype,
            size: file.size,
        });

        return await this.fileRepository.save(newFile);
    }

    async findAll(page: number = 1, limit: number = 10, search?: string) {
        const query = this.fileRepository.createQueryBuilder('file');

        if (search) {
            query.where('file.filename LIKE :search', { search: `%${search}%` });
        }

        query.orderBy('file.createdAt', 'DESC')
             .skip((page - 1) * limit)
             .take(limit);

        const [data, total] = await query.getManyAndCount();

        return {
            data,
            total,
            page,
            lastPage: Math.ceil(total / limit),
        };
    }

    async remove(id: string) {
        const file = await this.fileRepository.findOne({ where: { id } });
        if (!file) {
            throw new NotFoundException('File not found');
        }

        try {
            await this.s3Client.send(
                new DeleteObjectCommand({
                    Bucket: this.bucketName,
                    Key: file.key,
                }),
            );
        } catch (error) {
            this.logger.error(`Failed to delete file from S3: ${file.key}`, error);
        }

        return await this.fileRepository.remove(file);
    }
}
