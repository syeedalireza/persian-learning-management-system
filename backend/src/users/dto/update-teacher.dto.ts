import { IsString, IsEmail, IsOptional, Matches, IsBoolean } from 'class-validator';

export class UpdateTeacherDto {
    @IsString()
    @IsOptional()
    firstName?: string;

    @IsString()
    @IsOptional()
    lastName?: string;

    @IsString()
    @IsOptional()
    personnelCode?: string;

    @IsString()
    @IsOptional()
    degree?: string;

    @IsEmail({}, { message: 'ایمیل معتبر نیست' })
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    @Matches(/^09\d{9}$/, { message: 'شماره تلفن باید با 09 شروع شود و 11 رقم باشد' })
    phone?: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsString()
    @IsOptional()
    specialization?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}

