import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Role } from '../../common/enums/role.enum';
import { IsNationalCode } from '../../common/validators/is-national-code.validator';

export class CreateUserDto {
    @IsNationalCode()
    @IsNotEmpty()
    nationalCode: string;

    @IsString()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    password?: string; // Optional if auto-generated

    @IsEnum(Role, { each: true })
    @IsOptional()
    roles?: Role[];

    @IsString()
    @IsOptional()
    firstName?: string;

    @IsString()
    @IsOptional()
    lastName?: string;

    // Profile fields can be separate or included here depending on implementation
    // For simplicity, let's assume basic user creation first, then profile update
}

