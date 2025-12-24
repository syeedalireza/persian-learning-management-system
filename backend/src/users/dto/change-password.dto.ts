import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
    @IsString()
    @IsNotEmpty()
    currentPassword: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(6, { message: 'رمز عبور باید حداقل 6 کاراکتر باشد' })
    newPassword: string;

    @IsString()
    @IsNotEmpty()
    confirmPassword: string;
}

