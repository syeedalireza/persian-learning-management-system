import { User } from '../../users/entities/user.entity';
import { ArchiveFolder } from './archive-folder.entity';
import { PhysicalLocation } from './physical-location.entity';
export declare class Document {
    id: string;
    title: string;
    filePath: string;
    tags: string[];
    ownerUser: User;
    ownerUserId: string;
    folder: ArchiveFolder;
    folderId: string;
    physicalLocation: PhysicalLocation;
    physicalLocationId: string;
    createdAt: Date;
}
