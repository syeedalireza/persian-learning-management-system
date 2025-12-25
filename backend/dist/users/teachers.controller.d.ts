import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
export declare class TeachersController {
    private readonly teachersService;
    constructor(teachersService: TeachersService);
    findAll(): Promise<any[]>;
    getStatistics(): Promise<any>;
    findOne(id: string): Promise<any>;
    create(createTeacherDto: CreateTeacherDto): Promise<any>;
    update(id: string, updateTeacherDto: UpdateTeacherDto): Promise<any>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
