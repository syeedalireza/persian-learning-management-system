import { Classroom } from './classroom.entity';
export declare class AcademicYear {
    id: string;
    title: string;
    isCurrent: boolean;
    startDate: Date;
    endDate: Date;
    classrooms: Classroom[];
    createdAt: Date;
    updatedAt: Date;
}
