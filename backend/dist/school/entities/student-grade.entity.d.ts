import { User } from '../../users/entities/user.entity';
import { Classroom } from './classroom.entity';
import { Course } from '../../courses/entities/course.entity';
import { AcademicYear } from './academic-year.entity';
export declare class StudentGrade {
    id: string;
    student: User;
    teacher: User;
    classroom: Classroom;
    academicYear: AcademicYear;
    course: Course;
    title: string;
    score: number;
    maxScore: number;
    date: Date;
    description: string;
    appealStatus: string;
    appealComment: string;
    createdAt: Date;
}
