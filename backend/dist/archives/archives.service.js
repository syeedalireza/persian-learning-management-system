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
exports.ArchivesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const archive_entity_1 = require("./entities/archive.entity");
const document_entity_1 = require("./entities/document.entity");
const archive_folder_entity_1 = require("./entities/archive-folder.entity");
const physical_location_entity_1 = require("./entities/physical-location.entity");
const files_service_1 = require("../files/files.service");
let ArchivesService = class ArchivesService {
    archivesRepository;
    documentRepository;
    folderRepository;
    locationRepository;
    filesService;
    constructor(archivesRepository, documentRepository, folderRepository, locationRepository, filesService) {
        this.archivesRepository = archivesRepository;
        this.documentRepository = documentRepository;
        this.folderRepository = folderRepository;
        this.locationRepository = locationRepository;
        this.filesService = filesService;
    }
    async createDocument(createDocumentDto, file, user) {
        const filePath = file.filename
            ? `/uploads/archives/${file.filename}`
            : (file.path || 'unknown');
        const document = this.documentRepository.create({
            ...createDocumentDto,
            filePath,
            ownerUserId: createDocumentDto.ownerUserId || user.id,
        });
        return this.documentRepository.save(document);
    }
    async findAllDocuments(query) {
        const where = {};
        if (query.folderId === 'null') {
            where.folderId = (0, typeorm_2.IsNull)();
        }
        else if (query.folderId) {
            where.folderId = query.folderId;
        }
        if (query.ownerUserId)
            where.ownerUserId = query.ownerUserId;
        return this.documentRepository.find({
            where,
            relations: ['folder', 'physicalLocation', 'ownerUser'],
            order: { createdAt: 'DESC' }
        });
    }
    async findOneDocument(id) {
        return this.documentRepository.findOne({
            where: { id },
            relations: ['folder', 'physicalLocation', 'ownerUser']
        });
    }
    async removeDocument(id) {
        return this.documentRepository.delete(id);
    }
    async createFolder(createFolderDto) {
        const folder = this.folderRepository.create(createFolderDto);
        return this.folderRepository.save(folder);
    }
    async findAllFolders(parentId) {
        return this.folderRepository.find({
            relations: ['parent', 'children'],
            where: { parentId: parentId || (0, typeorm_2.IsNull)() }
        });
    }
    async createLocation(createLocationDto) {
        const location = this.locationRepository.create(createLocationDto);
        return this.locationRepository.save(location);
    }
    async findAllLocations() {
        return this.locationRepository.find();
    }
    async create(createArchiveDto, file, user) {
        return this.archivesRepository.save(this.archivesRepository.create({
            ...createArchiveDto,
            fileUrl: file.path,
            uploadedBy: user,
            mimeType: file.mimetype,
            size: file.size,
            originalName: file.originalname,
            category: createArchiveDto.category || 'GENERAL'
        }));
    }
    async findAll(query) {
        return this.archivesRepository.find();
    }
    async remove(id) {
        return this.archivesRepository.delete(id);
    }
    async findOne(id) {
        return this.archivesRepository.findOne({ where: { id } });
    }
};
exports.ArchivesService = ArchivesService;
exports.ArchivesService = ArchivesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(archive_entity_1.Archive)),
    __param(1, (0, typeorm_1.InjectRepository)(document_entity_1.Document)),
    __param(2, (0, typeorm_1.InjectRepository)(archive_folder_entity_1.ArchiveFolder)),
    __param(3, (0, typeorm_1.InjectRepository)(physical_location_entity_1.PhysicalLocation)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        files_service_1.FilesService])
], ArchivesService);
//# sourceMappingURL=archives.service.js.map