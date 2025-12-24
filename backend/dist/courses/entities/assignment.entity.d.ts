import { CourseOffering } from './course-offering.entity';
export declare class Assignment {
    id: string;
    courseOffering: CourseOffering;
    courseOfferingId: string;
    title: string;
    description: string;
    attachment: string;
    dueDate: Date;
    maxScore: number;
    createdAt: Date;
}
