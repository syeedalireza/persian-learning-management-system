import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { DisciplineType } from '../entities/discipline-log.entity';

export class CreateDisciplineLogDto {
    @IsUUID()
    @IsNotEmpty()
    studentId: string;

    @IsEnum(DisciplineType)
    @IsNotEmpty()
    type: DisciplineType;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @IsOptional()
    scoreDeduction?: number;
}

