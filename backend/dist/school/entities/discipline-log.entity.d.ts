import { User } from '../../users/entities/user.entity';
export declare enum DisciplineType {
    ABSENCE = "absence",
    DELAY = "delay",
    BEHAVIORAL = "behavioral",
    OTHER = "other"
}
export declare class DisciplineLog {
    id: string;
    student: User;
    studentId: string;
    date: Date;
    type: DisciplineType;
    isAuthorized: boolean;
    description: string;
    scoreDeduction: number;
    createdAt: Date;
}
