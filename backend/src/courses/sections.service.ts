import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Section } from './entities/section.entity';
import { Course } from './entities/course.entity';

@Injectable()
export class SectionsService {
    constructor(
        @InjectRepository(Section)
        private sectionsRepository: Repository<Section>,
        @InjectRepository(Course)
        private coursesRepository: Repository<Course>,
    ) {}

    async create(courseId: string, title: string) {
        const course = await this.coursesRepository.findOne({ where: { id: courseId } });
        if (!course) throw new Error('Course not found');

        const count = await this.sectionsRepository.count({ where: { course: { id: courseId } } });

        const section = this.sectionsRepository.create({
            title,
            course,
            order: count,
        });

        return this.sectionsRepository.save(section);
    }

    async update(id: string, title: string) {
        await this.sectionsRepository.update(id, { title });
        return this.sectionsRepository.findOne({ where: { id } });
    }

    async remove(id: string) {
        return this.sectionsRepository.delete(id);
    }

    async reorder(id: string, newOrder: number) {
        // Complex reordering logic can be added here
        // For now simple update
        await this.sectionsRepository.update(id, { order: newOrder });
        return this.sectionsRepository.findOne({ where: { id } });
    }
}

