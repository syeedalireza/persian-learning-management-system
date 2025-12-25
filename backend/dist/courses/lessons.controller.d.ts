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
    getSchedules(id: string): Promise<import("../school/entities/schedule.entity").Schedule[]>;
    create(createLessonDto: CreateLessonDto): Promise<import("./entities/lesson.entity").Lesson>;
    addSchedule(id: string, scheduleData: {
        dayOfWeek: string;
        startTime: string;
        endTime: string;
    }): Promise<import("../school/entities/schedule.entity").Schedule>;
    update(id: string, updateLessonDto: UpdateLessonDto): Promise<import("./entities/lesson.entity").Lesson>;
    remove(id: string): Promise<import("./entities/lesson.entity").Lesson>;
    removeSchedule(lessonId: string, scheduleId: string): Promise<import("typeorm").DeleteResult>;
    duplicate(id: string, data: {
        gradeLevelId?: number;
        teacherId?: string;
        classroomId?: string;
    }): Promise<import("./entities/lesson.entity").Lesson>;
    bulkDelete(body: {
        ids: string[];
    }): Promise<import("typeorm").DeleteResult>;
}
