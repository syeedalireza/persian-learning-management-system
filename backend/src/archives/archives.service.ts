import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Archive } from './entities/archive.entity'; // Keep for now
import { Document } from './entities/document.entity';
import { ArchiveFolder } from './entities/archive-folder.entity';
import { PhysicalLocation } from './entities/physical-location.entity';
import { CreateDocumentDto } from './dto/create-document.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { CreateLocationDto } from './dto/create-location.dto';
import { FilesService } from '../files/files.service';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ArchivesService {
    constructor(
        @InjectRepository(Archive)
        private archivesRepository: Repository<Archive>,
        @InjectRepository(Document)
        private documentRepository: Repository<Document>,
        @InjectRepository(ArchiveFolder)
        private folderRepository: Repository<ArchiveFolder>,
        @InjectRepository(PhysicalLocation)
        private locationRepository: Repository<PhysicalLocation>,
        private filesService: FilesService,
    ) {}

    // --- Documents ---
    async createDocument(createDocumentDto: CreateDocumentDto, file: Express.Multer.File, user: User) {
        // Store relative path for serving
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

    async findAllDocuments(query: any) {
        const where: any = {};
        if (query.folderId === 'null') {
            where.folderId = IsNull();
        } else if (query.folderId) {
            where.folderId = query.folderId;
        }
        
        if (query.ownerUserId) where.ownerUserId = query.ownerUserId;
        
        return this.documentRepository.find({
            where,
            relations: ['folder', 'physicalLocation', 'ownerUser'],
            order: { createdAt: 'DESC' }
        });
    }

    async findOneDocument(id: string) {
        return this.documentRepository.findOne({
            where: { id },
            relations: ['folder', 'physicalLocation', 'ownerUser']
        });
    }

    async removeDocument(id: string) {
        return this.documentRepository.delete(id);
    }

    // --- Folders ---
    async createFolder(createFolderDto: CreateFolderDto) {
        const folder = this.folderRepository.create(createFolderDto);
        return this.folderRepository.save(folder);
    }

    async findAllFolders(parentId?: string) {
        return this.folderRepository.find({
            relations: ['parent', 'children'],
            where: { parentId: parentId || IsNull() }
        });
    }

    // --- Physical Locations ---
    async createLocation(createLocationDto: CreateLocationDto) {
        const location = this.locationRepository.create(createLocationDto);
        return this.locationRepository.save(location);
    }

    async findAllLocations() {
        return this.locationRepository.find();
    }

    // --- Legacy / Generic Archive (if still needed) ---
    async create(createArchiveDto: any, file: Express.Multer.File, user: User) {
        // ... existing implementation if needed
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

    async findAll(query: any) {
        return this.archivesRepository.find();
    }
    
    async remove(id: string) {
         return this.archivesRepository.delete(id);
    }
    
    async findOne(id: string) {
        return this.archivesRepository.findOne({ where: { id } });
    }
}
