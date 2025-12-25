import { FilesService } from './files.service';
export declare class FilesController {
    private readonly filesService;
    constructor(filesService: FilesService);
    uploadFile(file: Express.Multer.File): Promise<import("./entities/file.entity").FileEntity>;
    findAll(page?: number, limit?: number, search?: string): Promise<{
        data: import("./entities/file.entity").FileEntity[];
        total: number;
        page: number;
        lastPage: number;
    }>;
    remove(id: string): Promise<import("./entities/file.entity").FileEntity>;
}
