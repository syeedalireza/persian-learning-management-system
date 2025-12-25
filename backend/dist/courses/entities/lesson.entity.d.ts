import { Section } from './section.entity';
import { User } from '../../users/entities/user.entity';
import { GradeLevel } from '../../school/entities/grade-level.entity';
import { Classroom } from '../../school/entities/classroom.entity';
export declare enum LessonType {
    VIDEO = "video",
    QUIZ = "quiz",
    ARTICLE = "article"
}
export declare class Lesson {
    id: string;
    title: string;
    description: string;
    type: LessonType;
    contentUrl: string;
    textContent: string;
    durationMinutes: number;
    isFreePreview: boolean;
    order: number;
    section: Section;
    gradeLevel: GradeLevel;
    teacher: User;
    classroom: Classroom;
    createdAt: Date;
    updatedAt: Date;
}
