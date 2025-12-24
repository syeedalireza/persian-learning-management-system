import { LessonType } from '../entities/lesson.entity';
export declare class LessonFiltersDto {
    search?: string;
    type?: LessonType;
    gradeLevelId?: number;
    teacherId?: string;
    isFreePreview?: boolean;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
}
