import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { TeacherProfile } from './entities/teacher-profile.entity';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
export declare class TeachersService {
    private usersRepository;
    private teacherProfileRepository;
    constructor(usersRepository: Repository<User>, teacherProfileRepository: Repository<TeacherProfile>);
    findAll(): Promise<any[]>;
    findOne(id: string): Promise<any>;
    create(createTeacherDto: CreateTeacherDto): Promise<any>;
    update(id: string, updateTeacherDto: UpdateTeacherDto): Promise<any>;
    remove(id: string): Promise<{
        message: string;
    }>;
    getStatistics(): Promise<any>;
}
