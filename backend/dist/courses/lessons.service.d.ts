import { Repository } from 'typeorm';
import { Lesson } from './entities/lesson.entity';
import { Section } from './entities/section.entity';
import { GradeLevel } from '../school/entities/grade-level.entity';
import { Classroom } from '../school/entities/classroom.entity';
import { Schedule } from '../school/entities/schedule.entity';
import { User } from '../users/entities/user.entity';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LessonFiltersDto } from './dto/lesson-filters.dto';
export declare class LessonsService {
    private lessonsRepository;
    private sectionsRepository;
    private gradeLevelsRepository;
    private classroomsRepository;
    private schedulesRepository;
    private usersRepository;
    constructor(lessonsRepository: Repository<Lesson>, sectionsRepository: Repository<Section>, gradeLevelsRepository: Repository<GradeLevel>, classroomsRepository: Repository<Classroom>, schedulesRepository: Repository<Schedule>, usersRepository: Repository<User>);
    findAll(filters: LessonFiltersDto): Promise<Lesson[]>;
    findOne(id: string): Promise<Lesson>;
    create(createLessonDto: CreateLessonDto): Promise<Lesson>;
    update(id: string, updateLessonDto: UpdateLessonDto): Promise<Lesson>;
    remove(id: string): Promise<Lesson>;
    duplicate(id: string, data: {
        gradeLevelId?: number;
        teacherId?: string;
        classroomId?: string;
    }): Promise<Lesson>;
    bulkDelete(ids: string[]): Promise<import("typeorm").DeleteResult>;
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
    getSchedules(lessonId: string): Promise<Schedule[]>;
    addSchedule(lessonId: string, scheduleData: {
        dayOfWeek: string;
        startTime: string;
        endTime: string;
    }): Promise<Schedule>;
    removeSchedule(scheduleId: string): Promise<import("typeorm").DeleteResult>;
}
