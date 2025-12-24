import { GradeLevel } from './grade-level.entity';
import { User } from '../../users/entities/user.entity';
import { AcademicYear } from './academic-year.entity';
export declare class Classroom {
    id: string;
    title: string;
    gradeLevel: GradeLevel;
    academicYear: AcademicYear;
    students: User[];
}
