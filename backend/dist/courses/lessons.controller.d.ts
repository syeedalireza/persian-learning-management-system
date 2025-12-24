import { LessonsService } from './lessons.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LessonFiltersDto } from './dto/lesson-filters.dto';
export declare class LessonsController {
    private readonly lessonsService;
    constructor(lessonsService: LessonsService);
    findAll(filters: LessonFiltersDto): Promise<import("./entities/lesson.entity").Lesson[]>;
    getStats(): Promise<{
        totalLessons: number;
        videoCount: number;
        quizCount: number;
        articleCount: number;
        freeLessons: number;
        totalDurationMinutes: number;
        totalDurationHours: number;
        teachersCount: number;
        gradeLevelsCount: number;
    }>;
    findOne(id: string): Promise<import("./entities/lesson.entity").Lesson>;
    create(createLessonDto: CreateLessonDto): Promise<import("./entities/lesson.entity").Lesson>;
    update(id: string, updateLessonDto: UpdateLessonDto): Promise<import("./entities/lesson.entity").Lesson>;
    remove(id: string): Promise<import("./entities/lesson.entity").Lesson>;
    duplicate(id: string, data: {
        gradeLevelId?: number;
        teacherId?: string;
    }): Promise<import("./entities/lesson.entity").Lesson>;
    bulkDelete(body: {
        ids: string[];
    }): Promise<import("typeorm").DeleteResult>;
}
