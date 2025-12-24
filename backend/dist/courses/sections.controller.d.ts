import { SectionsService } from './sections.service';
export declare class SectionsController {
    private readonly sectionsService;
    constructor(sectionsService: SectionsService);
    create(body: {
        courseId: string;
        title: string;
    }): Promise<import("./entities/section.entity").Section>;
    update(id: string, body: {
        title: string;
    }): Promise<import("./entities/section.entity").Section | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
    reorder(id: string, body: {
        order: number;
    }): Promise<import("./entities/section.entity").Section | null>;
}
