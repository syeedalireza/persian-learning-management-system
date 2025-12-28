import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Like } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { Role } from '../common/enums/role.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ParentsService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) {}

    async create(createParentDto: CreateUserDto): Promise<User> {
        const { nationalCode, password, ...rest } = createParentDto;

        const existingUser = await this.usersRepository.findOne({
            where: { nationalCode },
        });

        if (existingUser) {
            throw new ConflictException('کد ملی تکراری است');
        }

        const hashedPassword = await bcrypt.hash(password || nationalCode, 10); // Default password is national code

        const parent = this.usersRepository.create({
            ...rest,
            nationalCode,
            passwordHash: hashedPassword,
            roles: [Role.PARENT],
            isActive: true,
        });

        return this.usersRepository.save(parent);
    }

    async findAll(page: number = 1, limit: number = 10, search?: string) {
        const queryBuilder = this.usersRepository.createQueryBuilder('user')
            .where('user.roles LIKE :role', { role: `%${Role.PARENT}%` })
            .leftJoinAndSelect('user.children', 'children')
            .leftJoinAndSelect('children.studentProfile', 'studentProfile');

        if (search) {
            queryBuilder.andWhere(
                '(user.firstName LIKE :search OR user.lastName LIKE :search OR user.phone LIKE :search OR user.nationalCode LIKE :search)',
                { search: `%${search}%` },
            );
        }

        queryBuilder
            .skip((page - 1) * limit)
            .take(limit)
            .orderBy('user.createdAt', 'DESC');

        const [items, total] = await queryBuilder.getManyAndCount();

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findOne(id: string): Promise<User> {
        const parent = await this.usersRepository.findOne({
            where: { id },
            relations: ['children', 'children.studentProfile'],
        });

        if (!parent) {
            throw new NotFoundException('کاربر یافت نشد');
        }

        if (!parent.roles.includes(Role.PARENT)) {
             // Optional: allow if it's a generic user being treated as parent? 
             // Better strictly check role.
        }

        return parent;
    }

    async update(id: string, updateData: Partial<User>): Promise<User> {
        const parent = await this.findOne(id);
        
        // Remove sensitive fields
        delete updateData.passwordHash;
        delete updateData.id;

        Object.assign(parent, updateData);
        return this.usersRepository.save(parent);
    }

    async assignStudents(parentId: string, studentIds: string[]): Promise<User> {
        const parent = await this.usersRepository.findOne({
            where: { id: parentId },
            relations: ['children'],
        });

        if (!parent) {
            throw new NotFoundException('والد یافت نشد');
        }

        const students = await this.usersRepository.find({
            where: { 
                id: In(studentIds),
                // roles: Like(`%${Role.STUDENT}%`) // Optional check
            }
        });

        if (students.length !== studentIds.length) {
            throw new NotFoundException('برخی دانش‌آموزان یافت نشدند');
        }

        // Merge existing children with new ones, avoiding duplicates
        const existingIds = parent.children.map(c => c.id);
        const newStudents = students.filter(s => !existingIds.includes(s.id));
        
        parent.children = [...parent.children, ...newStudents];
        
        return this.usersRepository.save(parent);
    }

    async removeStudent(parentId: string, studentId: string): Promise<User> {
        const parent = await this.usersRepository.findOne({
            where: { id: parentId },
            relations: ['children'],
        });

        if (!parent) {
            throw new NotFoundException('والد یافت نشد');
        }

        parent.children = parent.children.filter(child => child.id !== studentId);
        
        return this.usersRepository.save(parent);
    }
}

