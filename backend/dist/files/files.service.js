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
var FilesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilesService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_s3_1 = require("@aws-sdk/client-s3");
const uuid_1 = require("uuid");
let FilesService = FilesService_1 = class FilesService {
    configService;
    s3Client;
    bucketName;
    logger = new common_1.Logger(FilesService_1.name);
    constructor(configService) {
        this.configService = configService;
        this.bucketName = this.configService.get('MINIO_BUCKET') || 'lms-files';
        const endpoint = this.configService.get('MINIO_ENDPOINT') || 'localhost';
        const port = this.configService.get('MINIO_PORT') || '9000';
        const useSSL = this.configService.get('MINIO_USE_SSL') === 'true';
        const accessKeyId = this.configService.get('MINIO_ACCESS_KEY') || 'minioadmin';
        const secretAccessKey = this.configService.get('MINIO_SECRET_KEY') || 'minioadmin';
        const url = `http${useSSL ? 's' : ''}://${endpoint}:${port}`;
        this.s3Client = new client_s3_1.S3Client({
            region: 'us-east-1',
            endpoint: url,
            forcePathStyle: true,
            credentials: {
                accessKeyId,
                secretAccessKey,
            },
        });
        this.ensureBucketExists();
    }
    async ensureBucketExists() {
        try {
            this.logger.log(`FilesService initialized for bucket: ${this.bucketName}`);
        }
        catch (e) {
            this.logger.error(e);
        }
    }
    async uploadFile(file) {
        const fileExtension = file.originalname.split('.').pop();
        const fileName = `${(0, uuid_1.v4)()}.${fileExtension}`;
        await this.s3Client.send(new client_s3_1.PutObjectCommand({
            Bucket: this.bucketName,
            Key: fileName,
            Body: file.buffer,
            ContentType: file.mimetype,
        }));
        return `http://localhost:9000/${this.bucketName}/${fileName}`;
    }
};
exports.FilesService = FilesService;
exports.FilesService = FilesService = FilesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FilesService);
//# sourceMappingURL=files.service.js.map