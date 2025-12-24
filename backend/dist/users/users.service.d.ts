import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class UsersService implements OnModuleInit {
    private usersRepository;
    private configService;
    private readonly logger;
    constructor(usersRepository: Repository<User>, configService: ConfigService);
    onModuleInit(): Promise<void>;
    private seedAdminUser;
    findOneByNationalCode(nationalCode: string): Promise<User | null>;
    findByUsername(username: string): Promise<User | null>;
    findOneById(id: string): Promise<User | null>;
    create(createUserDto: CreateUserDto | Partial<User>): Promise<User>;
    update(id: string, updateData: Partial<User>): Promise<User>;
    findAll(role?: string): Promise<User[]>;
    updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<User>;
    changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    getProfileWithActivity(userId: string): Promise<any>;
}
