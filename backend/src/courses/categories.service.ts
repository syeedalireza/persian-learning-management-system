import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(Category)
        private categoriesRepository: Repository<Category>,
    ) { }

    create(createCategoryDto: Partial<Category>) {
        const category = this.categoriesRepository.create(createCategoryDto);
        return this.categoriesRepository.save(category);
    }

    findAll() {
        return this.categoriesRepository.find();
    }

    findOne(id: string) {
        return this.categoriesRepository.findOneBy({ id });
    }

    async update(id: string, updateCategoryDto: Partial<Category>) {
        await this.categoriesRepository.update(id, updateCategoryDto);
        return this.categoriesRepository.findOneBy({ id });
    }

    remove(id: string) {
        return this.categoriesRepository.delete(id);
    }
}
