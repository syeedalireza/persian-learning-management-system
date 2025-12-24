import { DisciplineType } from '../entities/discipline-log.entity';
export declare class CreateDisciplineLogDto {
    studentId: string;
    type: DisciplineType;
    description?: string;
    scoreDeduction?: number;
}
