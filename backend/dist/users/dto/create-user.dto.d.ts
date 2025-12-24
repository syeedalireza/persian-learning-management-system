import { Role } from '../../common/enums/role.enum';
export declare class CreateUserDto {
    nationalCode: string;
    email?: string;
    password?: string;
    roles?: Role[];
    firstName?: string;
    lastName?: string;
}
