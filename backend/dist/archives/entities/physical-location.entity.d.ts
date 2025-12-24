import { Document } from './document.entity';
export declare class PhysicalLocation {
    id: string;
    title: string;
    cabinet: string;
    shelf: string;
    box: string;
    documents: Document[];
}
