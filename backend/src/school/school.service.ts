import { Injectable, NotFoundException, BadRequestException, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { GradeLevel } from './entities/grade-level.entity';
import { Classroom } from './entities/classroom.entity';
import { Schedule } from './entities/schedule.entity';
import { StudentGrade } from './entities/student-grade.entity';
import { AcademicYear } from './entities/academic-year.entity';
import { CreateGradeLevelDto } from './dto/create-grade-level.dto';
import { UpdateGradeLevelDto } from './dto/update-grade-level.dto';
import { CreateClassroomDto } from './dto/create-classroom.dto';
import { UpdateClassroomDto } from './dto/update-classroom.dto';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { CreateStudentGradeDto } from './dto/create-student-grade.dto';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { SchoolSettings } from './entities/school-settings.entity';
import { User } from '../users/entities/user.entity';
import { DisciplineLog, DisciplineType } from './entities/discipline-log.entity';
import { CreateDisciplineLogDto } from './dto/create-discipline-log.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class SchoolService implements OnModuleInit {
    private readonly logger = new Logger(SchoolService.name);

    constructor(
        @InjectRepository(GradeLevel)
        private gradeLevelRepository: Repository<GradeLevel>,
        @InjectRepository(Classroom)
        private classroomRepository: Repository<Classroom>,
        @InjectRepository(Schedule)
        private scheduleRepository: Repository<Schedule>,
        @InjectRepository(StudentGrade)
        private studentGradeRepository: Repository<StudentGrade>,
        @InjectRepository(AcademicYear)
        private academicYearRepository: Repository<AcademicYear>,
        @InjectRepository(DisciplineLog)
        private disciplineLogRepository: Repository<DisciplineLog>,
        @InjectRepository(SchoolSettings)
        private schoolSettingsRepository: Repository<SchoolSettings>,
    ) {}

    async getSettings(): Promise<Record<string, string>> {
        const settings = await this.schoolSettingsRepository.find();
        const result = {};
        settings.forEach(s => result[s.key] = s.value);
        return result;
    }

    async updateSetting(key: string, value: string): Promise<SchoolSettings> {
        let setting = await this.schoolSettingsRepository.findOneBy({ key });
        if (!setting) {
            setting = this.schoolSettingsRepository.create({ key, value });
        } else {
            setting.value = value;
        }
        return await this.schoolSettingsRepository.save(setting);
    }


    async onModuleInit() {
        // Create default academic year if none exists
        const count = await this.academicYearRepository.count();
        if (count === 0) {
            const currentYear = new Date().getFullYear();
            const nextYear = currentYear + 1;
            const defaultAcademicYear = this.academicYearRepository.create({
                title: `${currentYear}-${nextYear}`,
                isCurrent: true,
                startDate: new Date(`${currentYear}-09-01`),
                endDate: new Date(`${nextYear}-06-30`),
            });
            await this.academicYearRepository.save(defaultAcademicYear);
            this.logger.log(`Default academic year ${currentYear}-${nextYear} created.`);
        }
    }

    // Academic Year Methods
    async createAcademicYear(createAcademicYearDto: CreateAcademicYearDto): Promise<AcademicYear> {
        console.log('Processing createAcademicYear:', JSON.stringify(createAcademicYearDto));
        if (createAcademicYearDto.isCurrent) {
            // Deactivate all other years
            const currentYears = await this.academicYearRepository.find({ where: { isCurrent: true } });
            if (currentYears.length > 0) {
                await this.academicYearRepository.update({ isCurrent: true }, { isCurrent: false });
            }
        }

        // Fix date format for MySQL DATE column
        if (createAcademicYearDto.startDate) {
            createAcademicYearDto.startDate = new Date(createAcademicYearDto.startDate).toISOString().split('T')[0];
        }
        if (createAcademicYearDto.endDate) {
            createAcademicYearDto.endDate = new Date(createAcademicYearDto.endDate).toISOString().split('T')[0];
        }
        console.log('Modified DTO:', JSON.stringify(createAcademicYearDto));

        const academicYear = this.academicYearRepository.create(createAcademicYearDto);
        return await this.academicYearRepository.save(academicYear);
    }

    async findAllAcademicYears(): Promise<AcademicYear[]> {
        return await this.academicYearRepository.find({ order: { startDate: 'DESC' } });
    }

    async findActiveAcademicYear(): Promise<AcademicYear> {
        const activeYear = await this.academicYearRepository.findOne({ where: { isCurrent: true } });
        if (!activeYear) {
            // Optional: Return latest if no active set, or throw error
             const latest = await this.academicYearRepository.find({ order: { startDate: 'DESC' }, take: 1});
             if(!latest || latest.length === 0) throw new NotFoundException('No academic years found');
             return latest[0];
        }
        return activeYear;
    }

    async updateAcademicYear(id: string, updateAcademicYearDto: UpdateAcademicYearDto): Promise<AcademicYear> {
        const academicYear = await this.academicYearRepository.findOneBy({ id });
        if (!academicYear) throw new NotFoundException('Academic year not found');

        if (updateAcademicYearDto.isCurrent) {
            const currentYears = await this.academicYearRepository.find({ where: { isCurrent: true } });
            if (currentYears.length > 0) {
                await this.academicYearRepository.update({ isCurrent: true }, { isCurrent: false });
            }
        }
        
        // Fix date format for MySQL DATE column
        if (updateAcademicYearDto.startDate) {
            updateAcademicYearDto.startDate = new Date(updateAcademicYearDto.startDate).toISOString().split('T')[0];
        }
        if (updateAcademicYearDto.endDate) {
            updateAcademicYearDto.endDate = new Date(updateAcademicYearDto.endDate).toISOString().split('T')[0];
        }

        Object.assign(academicYear, updateAcademicYearDto);
        return await this.academicYearRepository.save(academicYear);
    }

    async removeAcademicYear(id: string): Promise<void> {
        const academicYear = await this.academicYearRepository.findOne({ 
            where: { id }, 
            relations: ['classrooms'] 
        });
        
        if (!academicYear) {
            throw new NotFoundException('Academic year not found');
        }

        // Check if this is the current active year
        if (academicYear.isCurrent) {
            throw new BadRequestException('Cannot delete the current active academic year');
        }

        // Check if there are any classrooms associated with this year
        if (academicYear.classrooms && academicYear.classrooms.length > 0) {
            throw new BadRequestException('Cannot delete academic year with existing classrooms');
        }

        await this.academicYearRepository.remove(academicYear);
    }

    // Grade Level Methods
    async createGradeLevel(createGradeLevelDto: CreateGradeLevelDto): Promise<GradeLevel> {
        const gradeLevel = this.gradeLevelRepository.create(createGradeLevelDto);
        return await this.gradeLevelRepository.save(gradeLevel);
    }

    async findAllGradeLevels(): Promise<GradeLevel[]> {
        return await this.gradeLevelRepository.find({ relations: ['classrooms'] });
    }

    async findOneGradeLevel(id: number): Promise<GradeLevel> {
        const gradeLevel = await this.gradeLevelRepository.findOne({ where: { id }, relations: ['classrooms'] });
        if (!gradeLevel) {
            throw new NotFoundException(`Grade level with ID ${id} not found`);
        }
        return gradeLevel;
    }

    async updateGradeLevel(id: number, updateGradeLevelDto: UpdateGradeLevelDto): Promise<GradeLevel> {
        const gradeLevel = await this.findOneGradeLevel(id);
        Object.assign(gradeLevel, updateGradeLevelDto);
        return await this.gradeLevelRepository.save(gradeLevel);
    }

    async removeGradeLevel(id: number): Promise<void> {
        const gradeLevel = await this.findOneGradeLevel(id);
        await this.gradeLevelRepository.remove(gradeLevel);
    }

    // Classroom Methods
    async createClassroom(createClassroomDto: CreateClassroomDto): Promise<Classroom> {
        const gradeLevel = await this.findOneGradeLevel(createClassroomDto.gradeLevelId);
        
        let academicYear: AcademicYear;
        if (createClassroomDto.academicYearId) {
             const foundYear = await this.academicYearRepository.findOneBy({ id: createClassroomDto.academicYearId });
             if (!foundYear) throw new NotFoundException('Academic year not found');
             academicYear = foundYear;
        } else {
             academicYear = await this.findActiveAcademicYear();
        }
        
        const classroom = this.classroomRepository.create({
            title: createClassroomDto.title,
            gradeLevel: gradeLevel,
            academicYear: academicYear,
        });
        return await this.classroomRepository.save(classroom);
    }

    async findAllClassrooms(): Promise<Classroom[]> {
        try {
            const activeYear = await this.findActiveAcademicYear();
            return await this.classroomRepository.find({ 
                where: { academicYear: { id: activeYear.id } },
                relations: ['gradeLevel', 'students'] 
            });
        } catch (error) {
            // If no academic year exists, return all classrooms
            return await this.classroomRepository.find({ 
                relations: ['gradeLevel', 'students', 'academicYear'] 
            });
        }
    }

    async findOneClassroom(id: string): Promise<Classroom> {
        const classroom = await this.classroomRepository.findOne({ where: { id }, relations: ['gradeLevel', 'students', 'academicYear'] });
        if (!classroom) {
            throw new NotFoundException(`Classroom with ID ${id} not found`);
        }
        return classroom;
    }

    async updateClassroom(id: string, updateClassroomDto: UpdateClassroomDto): Promise<Classroom> {
        const classroom = await this.findOneClassroom(id);
        
        if (updateClassroomDto.title) {
            classroom.title = updateClassroomDto.title;
        }
        
        if (updateClassroomDto.gradeLevelId) {
            const gradeLevel = await this.findOneGradeLevel(updateClassroomDto.gradeLevelId);
            classroom.gradeLevel = gradeLevel;
        }

        return await this.classroomRepository.save(classroom);
    }

    async removeClassroom(id: string): Promise<void> {
        const classroom = await this.findOneClassroom(id);
        await this.classroomRepository.remove(classroom);
    }

    // Schedule Methods
    async createSchedule(teacher: User, createScheduleDto: CreateScheduleDto): Promise<Schedule> {
        const classroom = await this.findOneClassroom(createScheduleDto.classroomId);
        if (!classroom) throw new NotFoundException('Classroom not found');

        const schedule = this.scheduleRepository.create({
            ...createScheduleDto,
            teacher,
            classroom,
            academicYear: classroom.academicYear, // Inherit academic year from classroom
            course: createScheduleDto.courseId ? { id: createScheduleDto.courseId } as any : null,
        });
        return await this.scheduleRepository.save(schedule);
    }

    async findAllSchedules(teacher?: User): Promise<Schedule[]> {
        try {
            const activeYear = await this.findActiveAcademicYear();
            const where: any = { academicYear: { id: activeYear.id } };
            if (teacher) {
                where.teacher = { id: teacher.id };
            }
            return await this.scheduleRepository.find({
                where,
                relations: ['classroom', 'course', 'teacher'],
                order: { dayOfWeek: 'ASC', startTime: 'ASC' }
            });
        } catch (error) {
            // If no academic year exists, return all schedules
            const where: any = {};
            if (teacher) {
                where.teacher = { id: teacher.id };
            }
            return await this.scheduleRepository.find({
                where,
                relations: ['classroom', 'course', 'teacher', 'academicYear'],
                order: { dayOfWeek: 'ASC', startTime: 'ASC' }
            });
        }
    }

    async findSchedulesByClassroom(classroomId: string): Promise<Schedule[]> {
         return await this.scheduleRepository.find({
            where: { classroom: { id: classroomId } },
            relations: ['classroom', 'course', 'teacher'],
            order: { dayOfWeek: 'ASC', startTime: 'ASC' }
        });
    }

    async removeSchedule(id: string): Promise<void> {
        await this.scheduleRepository.delete(id);
    }

    // Student Grade Methods
    async createStudentGrade(teacher: User, createStudentGradeDto: CreateStudentGradeDto): Promise<StudentGrade> {
        const classroom = await this.findOneClassroom(createStudentGradeDto.classroomId);
        
        // Fix date format for MySQL DATE column
        if (createStudentGradeDto.date) {
            createStudentGradeDto.date = new Date(createStudentGradeDto.date).toISOString().split('T')[0];
        }

        const grade = this.studentGradeRepository.create({
            ...createStudentGradeDto,
            teacher,
            student: { id: createStudentGradeDto.studentId } as User,
            classroom,
            academicYear: classroom.academicYear,
            course: createStudentGradeDto.courseId ? { id: createStudentGradeDto.courseId } as any : null,
        });
        return await this.studentGradeRepository.save(grade);
    }

    async createStudentGradesBulk(teacher: User, createStudentGradeDtos: CreateStudentGradeDto[]): Promise<StudentGrade[]> {
        if (!createStudentGradeDtos.length) return [];
        
        // Optimization: Fetch classroom once if all are same, but they might be different.
        // Assuming bulk usually happens for one class.
        // We need to map DTOs to entities.
        
        // For safety, we process one by one or group by classroom.
        // Let's do simple map for now, assuming classroom exists.
        
        const grades: StudentGrade[] = [];
        for (const dto of createStudentGradeDtos) {
             // Fix date format for MySQL DATE column
             if (dto.date) {
                 dto.date = new Date(dto.date).toISOString().split('T')[0];
             }

             const classroom = await this.classroomRepository.findOne({ where: { id: dto.classroomId }, relations: ['academicYear'] });
             if (classroom) {
                 grades.push(this.studentGradeRepository.create({
                     ...dto,
                     teacher,
                     student: { id: dto.studentId } as User,
                     classroom,
                     academicYear: classroom.academicYear,
                     course: dto.courseId ? { id: dto.courseId } as any : null,
                 }));
             }
        }
        
        return await this.studentGradeRepository.save(grades);
    }

    async findStudentGrades(studentId: string): Promise<StudentGrade[]> {
        return await this.studentGradeRepository.find({
            where: { student: { id: studentId } },
            relations: ['classroom', 'course', 'teacher'],
            order: { date: 'DESC' }
        });
    }

    async findClassroomGrades(classroomId: string): Promise<StudentGrade[]> {
        return await this.studentGradeRepository.find({
            where: { classroom: { id: classroomId } },
            relations: ['student', 'course', 'teacher'],
            order: { date: 'DESC' }
        });
    }

    // Discipline Methods
    async createDisciplineLog(createDisciplineLogDto: CreateDisciplineLogDto): Promise<DisciplineLog> {
        const log = this.disciplineLogRepository.create({
            student: { id: createDisciplineLogDto.studentId } as User,
            type: createDisciplineLogDto.type,
            description: createDisciplineLogDto.description,
            scoreDeduction: createDisciplineLogDto.scoreDeduction || 0,
            date: new Date(),
        });
        return await this.disciplineLogRepository.save(log);
    }

    async findStudentDisciplineLogs(studentId: string): Promise<DisciplineLog[]> {
        return await this.disciplineLogRepository.find({
            where: { student: { id: studentId } },
            order: { createdAt: 'DESC' }
        });
    }

    async findStudentSchedule(studentId: string): Promise<Schedule[]> {
        const student = await this.classroomRepository.manager.findOne(User, {
            where: { id: studentId },
            relations: ['classroom']
        });

        if (!student || !student.classroom) {
            return [];
        }

        return await this.findSchedulesByClassroom(student.classroom.id);
    }

    // Classroom Student Management Methods
    async assignStudentToClassroom(classroomId: string, studentId: string): Promise<Classroom> {
        const classroom = await this.findOneClassroom(classroomId);
        
        // Check if student exists and is a student
        const student = await this.classroomRepository.manager.findOne(User, {
            where: { id: studentId },
            relations: ['classroom']
        });
        
        if (!student) {
            throw new NotFoundException('Student not found');
        }

        // Assign student to classroom
        student.classroom = classroom;
        await this.classroomRepository.manager.save(student);
        
        // Return updated classroom with students
        return this.findOneClassroom(classroomId);
    }

    async removeStudentFromClassroom(classroomId: string, studentId: string): Promise<Classroom> {
        const classroom = await this.findOneClassroom(classroomId);
        
        const student = await this.classroomRepository.manager.findOne(User, {
            where: { id: studentId, classroom: { id: classroomId } }
        });
        
        if (!student) {
            throw new NotFoundException('Student not found in this classroom');
        }

        student.classroom = null;
        await this.classroomRepository.manager.save(student);
        
        return this.findOneClassroom(classroomId);
    }

    async getAvailableStudents(classroomId: string): Promise<User[]> {
        // Get students without a classroom or in different classroom
        const students = await this.classroomRepository.manager.find(User, {
            where: [
                { classroom: IsNull() },
            ],
            relations: ['studentProfile'],
            order: {
                firstName: 'ASC',
            }
        });

        // Filter only students with student role
        return students.filter(user => user.roles.includes(Role.STUDENT));
    }

    async getClassroomStats(): Promise<any> {
        const activeYear = await this.findActiveAcademicYear();
        
        const classrooms = await this.classroomRepository.find({
            where: { academicYear: { id: activeYear.id } },
            relations: ['students', 'gradeLevel']
        });

        const totalClasses = classrooms.length;
        const totalStudents = classrooms.reduce((sum, c) => sum + (c.students?.length || 0), 0);
        const emptyClasses = classrooms.filter(c => !c.students || c.students.length === 0).length;
        const averageStudents = totalClasses > 0 ? Math.round(totalStudents / totalClasses) : 0;

        // Get grade level distribution
        const gradeLevelStats = {};
        classrooms.forEach(c => {
            const gradeTitle = c.gradeLevel?.title || 'بدون پایه';
            if (!gradeLevelStats[gradeTitle]) {
                gradeLevelStats[gradeTitle] = 0;
            }
            gradeLevelStats[gradeTitle]++;
        });

        return {
            totalClasses,
            totalStudents,
            emptyClasses,
            averageStudents,
            gradeLevelStats,
        };
    }
}
