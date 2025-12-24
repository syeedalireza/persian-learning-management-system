import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto): Promise<User>;
    findAll(role?: string): Promise<User[]>;
    update(id: string, updateUserDto: Partial<User>): Promise<User>;
    getMyProfile(req: any): Promise<any>;
    updateMyProfile(req: any, updateProfileDto: UpdateProfileDto): Promise<User>;
    changePassword(req: any, changePasswordDto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    uploadProfileImage(req: any, file: Express.Multer.File): Promise<{
        message: string;
        imageUrl: string;
    }>;
}
