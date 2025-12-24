import { IsString, IsNotEmpty, IsNumber, IsUUID, IsOptional } from 'class-validator';

export class CreateClassroomDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsNumber()
    @IsNotEmpty()
    gradeLevelId: number;

    @IsUUID()
    @IsOptional()
    academicYearId?: string;
}
