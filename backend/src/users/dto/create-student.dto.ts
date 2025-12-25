import { IsNotEmpty, IsOptional, IsString, IsDateString, IsEnum } from 'class-validator';
import { IsNationalCode } from '../../common/validators/is-national-code.validator';
import { Gender } from '../../common/enums/gender.enum';

export class CreateStudentDto {
    @IsNationalCode()
    @IsNotEmpty()
    nationalCode: string;

    @IsString()
    @IsNotEmpty()
    firstName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsString()
    @IsNotEmpty()
    fatherName: string;

    @IsString()
    @IsOptional()
    password?: string;

    @IsString()
    @IsNotEmpty()
    phone: string; // Student phone

    @IsString()
    @IsNotEmpty()
    parentPhone: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsString()
    @IsNotEmpty()
    major: string;

    @IsString()
    @IsOptional()
    studentCode?: string; // If not provided, might use nationalCode or generate one

    @IsString()
    @IsOptional()
    classroomId?: string; // To assign to a class immediately

    @IsEnum(Gender)
    @IsOptional()
    gender?: Gender;
}

