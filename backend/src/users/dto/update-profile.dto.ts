import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateProfileDto {
    @IsString()
    @IsOptional()
    @MaxLength(50)
    firstName?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    lastName?: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    @MaxLength(15)
    phone?: string;

    @IsString()
    @IsOptional()
    @MaxLength(255)
    address?: string;

    @IsString()
    @IsOptional()
    profileImage?: string; // URL or path to image

    @IsString()
    @IsOptional()
    signatureImage?: string;
}

