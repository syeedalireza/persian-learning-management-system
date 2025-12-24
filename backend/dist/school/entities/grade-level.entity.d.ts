import { Classroom } from './classroom.entity';
export declare class GradeLevel {
    id: number;
    title: string;
    description: string;
    classrooms: Classroom[];
}
