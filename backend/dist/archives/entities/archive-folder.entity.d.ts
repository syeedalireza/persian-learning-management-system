import { Document } from './document.entity';
export declare class ArchiveFolder {
    id: string;
    title: string;
    parent: ArchiveFolder;
    parentId: string;
    children: ArchiveFolder[];
    documents: Document[];
}
