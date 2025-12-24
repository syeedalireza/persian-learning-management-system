import { ConfigService } from '@nestjs/config';
export declare class FilesService {
    private configService;
    private s3Client;
    private bucketName;
    private readonly logger;
    constructor(configService: ConfigService);
    private ensureBucketExists;
    uploadFile(file: Express.Multer.File): Promise<string>;
}
