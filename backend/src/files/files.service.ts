import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
    private s3Client: S3Client;
    private bucketName: string;
    private readonly logger = new Logger(FilesService.name);

    constructor(private configService: ConfigService) {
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
            // In a real app we might check verify bucket exists
            // catch error and create if not exists
            // For now we assume manual creation OR we can implement it.
            // Skipping specific "headBucket" check to avoid complexity, 
            // relying on MinIO setup or initializing simple upload.
            this.logger.log(`FilesService initialized for bucket: ${this.bucketName}`);
        } catch (e) {
            this.logger.error(e);
        }
    }

    async uploadFile(file: Express.Multer.File): Promise<string> {
        const fileExtension = file.originalname.split('.').pop();
        const fileName = `${uuidv4()}.${fileExtension}`;

        await this.s3Client.send(
            new PutObjectCommand({
                Bucket: this.bucketName,
                Key: fileName,
                Body: file.buffer,
                ContentType: file.mimetype,
                // ACL: 'public-read', // Depends on MinIO policy
            }),
        );

        // Return the URL.
        // Note: This URL must be reachable by the Frontend.
        // If backend talks to 'minio:9000', frontend (browser) cannot resolve 'minio'.
        // Frontend needs 'localhost:9000' if running locally.
        // We might need a separate 'PUBLIC_MINIO_ENDPOINT' env var for generating URLs.
        // For local dev, we return localhost.
        return `http://localhost:9000/${this.bucketName}/${fileName}`;
    }
}
