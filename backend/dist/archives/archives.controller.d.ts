import { ArchivesService } from './archives.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { CreateLocationDto } from './dto/create-location.dto';
export declare class ArchivesController {
    private readonly archivesService;
    constructor(archivesService: ArchivesService);
    createDocument(createDocumentDto: CreateDocumentDto, file: Express.Multer.File, req: any): Promise<import("./entities/document.entity").Document>;
    findAllDocuments(query: any): Promise<import("./entities/document.entity").Document[]>;
    findOneDocument(id: string): Promise<import("./entities/document.entity").Document | null>;
    removeDocument(id: string): Promise<import("typeorm").DeleteResult>;
    createFolder(createFolderDto: CreateFolderDto): Promise<import("./entities/archive-folder.entity").ArchiveFolder>;
    findAllFolders(parentId?: string): Promise<import("./entities/archive-folder.entity").ArchiveFolder[]>;
    createLocation(createLocationDto: CreateLocationDto): Promise<import("./entities/physical-location.entity").PhysicalLocation>;
    findAllLocations(): Promise<import("./entities/physical-location.entity").PhysicalLocation[]>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
}
