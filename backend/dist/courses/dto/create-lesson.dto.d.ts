import { LessonType } from '../entities/lesson.entity';
export declare class CreateLessonDto {
    title: string;
    description?: string;
    type: LessonType;
    contentUrl?: string;
    textContent?: string;
    durationMinutes?: number;
    isFreePreview?: boolean;
    sectionId?: string;
    gradeLevelId?: number;
    teacherId?: string;
}
