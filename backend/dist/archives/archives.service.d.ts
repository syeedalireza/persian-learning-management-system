import { Repository } from 'typeorm';
import { Archive } from './entities/archive.entity';
import { Document } from './entities/document.entity';
import { ArchiveFolder } from './entities/archive-folder.entity';
import { PhysicalLocation } from './entities/physical-location.entity';
import { CreateDocumentDto } from './dto/create-document.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { CreateLocationDto } from './dto/create-location.dto';
import { FilesService } from '../files/files.service';
import { User } from '../users/entities/user.entity';
export declare class ArchivesService {
    private archivesRepository;
    private documentRepository;
    private folderRepository;
    private locationRepository;
    private filesService;
    constructor(archivesRepository: Repository<Archive>, documentRepository: Repository<Document>, folderRepository: Repository<ArchiveFolder>, locationRepository: Repository<PhysicalLocation>, filesService: FilesService);
    createDocument(createDocumentDto: CreateDocumentDto, file: Express.Multer.File, user: User): Promise<Document>;
    findAllDocuments(query: any): Promise<Document[]>;
    findOneDocument(id: string): Promise<Document | null>;
    createFolder(createFolderDto: CreateFolderDto): Promise<ArchiveFolder>;
    findAllFolders(): Promise<ArchiveFolder[]>;
    createLocation(createLocationDto: CreateLocationDto): Promise<PhysicalLocation>;
    findAllLocations(): Promise<PhysicalLocation[]>;
    create(createArchiveDto: any, file: Express.Multer.File, user: User): Promise<Archive[]>;
    findAll(query: any): Promise<Archive[]>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
    findOne(id: string): Promise<Archive | null>;
}
