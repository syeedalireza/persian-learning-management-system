import { Repository } from 'typeorm';
import { Section } from './entities/section.entity';
import { Course } from './entities/course.entity';
export declare class SectionsService {
    private sectionsRepository;
    private coursesRepository;
    constructor(sectionsRepository: Repository<Section>, coursesRepository: Repository<Course>);
    create(courseId: string, title: string): Promise<Section>;
    update(id: string, title: string): Promise<Section | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
    reorder(id: string, newOrder: number): Promise<Section | null>;
}
