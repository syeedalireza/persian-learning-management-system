import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In } from 'typeorm';
import { Lesson, LessonType } from './entities/lesson.entity';
import { Section } from './entities/section.entity';
import { GradeLevel } from '../school/entities/grade-level.entity';
import { Classroom } from '../school/entities/classroom.entity';
import { Schedule } from '../school/entities/schedule.entity';
import { User } from '../users/entities/user.entity';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LessonFiltersDto } from './dto/lesson-filters.dto';
import { DayOfWeek } from '../common/enums/day-of-week.enum';

@Injectable()
export class LessonsService {
    constructor(
        @InjectRepository(Lesson)
        private lessonsRepository: Repository<Lesson>,
        @InjectRepository(Section)
        private sectionsRepository: Repository<Section>,
        @InjectRepository(GradeLevel)
        private gradeLevelsRepository: Repository<GradeLevel>,
        @InjectRepository(Classroom)
        private classroomsRepository: Repository<Classroom>,
        @InjectRepository(Schedule)
        private schedulesRepository: Repository<Schedule>,
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) {}

    async findAll(filters: LessonFiltersDto) {
        const query = this.lessonsRepository.createQueryBuilder('lesson')
            .leftJoinAndSelect('lesson.gradeLevel', 'gradeLevel')
            .leftJoinAndSelect('lesson.teacher', 'teacher')
            .leftJoinAndSelect('lesson.classroom', 'classroom')
            .leftJoinAndSelect('lesson.section', 'section');

        // Apply filters
        if (filters.search) {
            query.andWhere('lesson.title LIKE :search', { search: `%${filters.search}%` });
        }

        if (filters.type) {
            query.andWhere('lesson.type = :type', { type: filters.type });
        }

        if (filters.gradeLevelId) {
            query.andWhere('lesson.gradeLevelId = :gradeLevelId', { gradeLevelId: filters.gradeLevelId });
        }

        if (filters.teacherId) {
            query.andWhere('lesson.teacherId = :teacherId', { teacherId: filters.teacherId });
        }

        if (filters.isFreePreview !== undefined) {
            query.andWhere('lesson.isFreePreview = :isFreePreview', { isFreePreview: filters.isFreePreview });
        }

        // Apply sorting
        const sortBy = filters.sortBy || 'createdAt';
        const sortOrder = filters.sortOrder || 'DESC';
        query.orderBy(`lesson.${sortBy}`, sortOrder);

        return query.getMany();
    }

    async findOne(id: string) {
        const lesson = await this.lessonsRepository.findOne({
            where: { id },
            relations: ['gradeLevel', 'teacher', 'classroom', 'section'],
        });

        if (!lesson) {
            throw new NotFoundException('درس یافت نشد');
        }

        return lesson;
    }

    async create(createLessonDto: CreateLessonDto) {
        const lesson = this.lessonsRepository.create({
            title: createLessonDto.title,
            description: createLessonDto.description,
            type: LessonType.VIDEO, // Default to video
            durationMinutes: 0,
            isFreePreview: false,
        });

        // Set relations if provided
        if (createLessonDto.gradeLevelId) {
            const gradeLevel = await this.gradeLevelsRepository.findOne({ where: { id: createLessonDto.gradeLevelId } });
            if (gradeLevel) {
                lesson.gradeLevel = gradeLevel;
            }
        }

        if (createLessonDto.teacherId) {
            const teacher = await this.usersRepository.findOne({ where: { id: createLessonDto.teacherId } });
            if (teacher) {
                lesson.teacher = teacher;
            }
        }

        if (createLessonDto.classroomId) {
            const classroom = await this.classroomsRepository.findOne({ where: { id: createLessonDto.classroomId } });
            if (classroom) {
                lesson.classroom = classroom;
            }
        }

        return this.lessonsRepository.save(lesson);
    }

    async update(id: string, updateLessonDto: UpdateLessonDto) {
        const lesson = await this.findOne(id);

        // Update basic fields
        if (updateLessonDto.title !== undefined) lesson.title = updateLessonDto.title;
        if (updateLessonDto.description !== undefined) lesson.description = updateLessonDto.description;

        // Update relations if provided
        if (updateLessonDto.gradeLevelId !== undefined) {
            if (updateLessonDto.gradeLevelId) {
                const gradeLevel = await this.gradeLevelsRepository.findOne({ where: { id: updateLessonDto.gradeLevelId } });
                if (gradeLevel) {
                    lesson.gradeLevel = gradeLevel;
                }
            } else {
                (lesson as any).gradeLevel = null;
            }
        }

        if (updateLessonDto.teacherId !== undefined) {
            if (updateLessonDto.teacherId) {
                const teacher = await this.usersRepository.findOne({ where: { id: updateLessonDto.teacherId } });
                if (teacher) {
                    lesson.teacher = teacher;
                }
            } else {
                (lesson as any).teacher = null;
            }
        }

        if (updateLessonDto.classroomId !== undefined) {
            if (updateLessonDto.classroomId) {
                const classroom = await this.classroomsRepository.findOne({ where: { id: updateLessonDto.classroomId } });
                if (classroom) {
                    lesson.classroom = classroom;
                }
            } else {
                (lesson as any).classroom = null;
            }
        }

        return this.lessonsRepository.save(lesson);
    }

    async remove(id: string) {
        const lesson = await this.findOne(id);
        return this.lessonsRepository.remove(lesson);
    }

    async duplicate(id: string, data: { gradeLevelId?: number; teacherId?: string; classroomId?: string }) {
        const originalLesson = await this.findOne(id);

        const duplicatedLesson = this.lessonsRepository.create({
            title: `کپی از: ${originalLesson.title}`,
            description: originalLesson.description,
            type: originalLesson.type,
            contentUrl: originalLesson.contentUrl,
            textContent: originalLesson.textContent,
            durationMinutes: originalLesson.durationMinutes,
            isFreePreview: originalLesson.isFreePreview,
        });

        // Use new gradeLevel or original
        if (data.gradeLevelId) {
            const gradeLevel = await this.gradeLevelsRepository.findOne({ where: { id: data.gradeLevelId } });
            if (gradeLevel) {
                duplicatedLesson.gradeLevel = gradeLevel;
            }
        } else if (originalLesson.gradeLevel) {
            duplicatedLesson.gradeLevel = originalLesson.gradeLevel;
        }

        // Use new teacher or original
        if (data.teacherId) {
            const teacher = await this.usersRepository.findOne({ where: { id: data.teacherId } });
            if (teacher) {
                duplicatedLesson.teacher = teacher;
            }
        } else if (originalLesson.teacher) {
            duplicatedLesson.teacher = originalLesson.teacher;
        }

        // Use new classroom or original
        if (data.classroomId) {
            const classroom = await this.classroomsRepository.findOne({ where: { id: data.classroomId } });
            if (classroom) {
                duplicatedLesson.classroom = classroom;
            }
        } else if (originalLesson.classroom) {
            duplicatedLesson.classroom = originalLesson.classroom;
        }

        return this.lessonsRepository.save(duplicatedLesson);
    }

    async bulkDelete(ids: string[]) {
        return this.lessonsRepository.delete({ id: In(ids) });
    }

    async getStats() {
        const totalLessons = await this.lessonsRepository.count();
        
        const videoCount = await this.lessonsRepository.count({ where: { type: LessonType.VIDEO } });
        const quizCount = await this.lessonsRepository.count({ where: { type: LessonType.QUIZ } });
        const articleCount = await this.lessonsRepository.count({ where: { type: LessonType.ARTICLE } });
        
        const freeLessons = await this.lessonsRepository.count({ where: { isFreePreview: true } });
        
        const totalDuration = await this.lessonsRepository
            .createQueryBuilder('lesson')
            .select('SUM(lesson.durationMinutes)', 'total')
            .getRawOne();

        const teachersCount = await this.lessonsRepository
            .createQueryBuilder('lesson')
            .select('COUNT(DISTINCT lesson.teacherId)', 'count')
            .where('lesson.teacherId IS NOT NULL')
            .getRawOne();

        const gradeLevelsCount = await this.lessonsRepository
            .createQueryBuilder('lesson')
            .select('COUNT(DISTINCT lesson.gradeLevelId)', 'count')
            .where('lesson.gradeLevelId IS NOT NULL')
            .getRawOne();

        return {
            totalLessons,
            videoCount,
            quizCount,
            articleCount,
            freeLessons,
            totalDurationMinutes: parseInt(totalDuration?.total || '0'),
            totalDurationHours: Math.round(parseInt(totalDuration?.total || '0') / 60),
            teachersCount: parseInt(teachersCount?.count || '0'),
            gradeLevelsCount: parseInt(gradeLevelsCount?.count || '0'),
        };
    }

    async getSchedules(lessonId: string) {
        return this.schedulesRepository.find({
            where: { lesson: { id: lessonId } },
            order: { dayOfWeek: 'ASC', startTime: 'ASC' }
        });
    }

    async addSchedule(lessonId: string, scheduleData: { dayOfWeek: string; startTime: string; endTime: string }) {
        const lesson = await this.findOne(lessonId);
        
        const schedule = this.schedulesRepository.create({
            lesson,
            dayOfWeek: scheduleData.dayOfWeek as DayOfWeek,
            startTime: scheduleData.startTime,
            endTime: scheduleData.endTime,
            teacher: lesson.teacher,
            classroom: lesson.classroom,
        });

        return this.schedulesRepository.save(schedule);
    }

    async removeSchedule(scheduleId: string) {
        return this.schedulesRepository.delete(scheduleId);
    }
}

