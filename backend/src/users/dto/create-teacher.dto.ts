import { IsString, IsNotEmpty, IsEmail, IsOptional, Matches, MinLength } from 'class-validator';

export class CreateTeacherDto {
    @IsString()
    @IsNotEmpty({ message: 'کد ملی الزامی است' })
    @Matches(/^\d{10}$/, { message: 'کد ملی باید 10 رقم باشد' })
    nationalCode: string;

    @IsString()
    @IsNotEmpty({ message: 'نام الزامی است' })
    firstName: string;

    @IsString()
    @IsNotEmpty({ message: 'نام خانوادگی الزامی است' })
    lastName: string;

    @IsString()
    @IsNotEmpty({ message: 'کد پرسنلی الزامی است' })
    personnelCode: string;

    @IsString()
    @IsNotEmpty({ message: 'مدرک تحصیلی الزامی است' })
    degree: string;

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
    @MinLength(6, { message: 'رمز عبور باید حداقل 6 کاراکتر باشد' })
    @IsOptional()
    password?: string;

    @IsString()
    @IsOptional()
    specialization?: string; // تخصص اصلی معلم
}

