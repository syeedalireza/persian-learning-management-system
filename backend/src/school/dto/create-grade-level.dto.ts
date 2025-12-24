import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateGradeLevelDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsOptional()
    description?: string;
}

