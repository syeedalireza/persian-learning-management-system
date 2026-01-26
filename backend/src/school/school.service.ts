import { Injectable, NotFoundException, BadRequestException, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, Not } from 'typeorm';
import { GradeLevel } from './entities/grade-level.entity';
import { Classroom } from './entities/classroom.entity';
import { Schedule } from './entities/schedule.entity';
import { StudentGrade } from './entities/student-grade.entity';
import { AcademicYear } from './entities/academic-year.entity';
import { ClassEnrollment } from './entities/class-enrollment.entity';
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
import { CourseOffering } from '../courses/entities/course-offering.entity';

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
        @InjectRepository(ClassEnrollment)
        private classEnrollmentRepository: Repository<ClassEnrollment>,
        @InjectRepository(User)
        private userRepository: Repository<User>,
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
                relations: ['gradeLevel', 'academicYear'] 
            });
        } catch (error) {
            // If no academic year exists, return all classrooms
            return await this.classroomRepository.find({ 
                relations: ['gradeLevel', 'academicYear'] 
            });
        }
    }

    async findOneClassroom(id: string): Promise<Classroom> {
        const classroom = await this.classroomRepository.findOne({ 
            where: { id }, 
            relations: ['gradeLevel', 'academicYear'] 
        });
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
        // Note: Schedule now requires CourseOffering, not just classroom
        // This method needs to be updated to accept courseOfferingId instead
        throw new BadRequestException('This method is deprecated. Please create CourseOffering first and use courseOfferingId.');
    }

    async findAllSchedules(teacher?: User): Promise<Schedule[]> {
        try {
            const activeYear = await this.findActiveAcademicYear();
            const where: any = { academicYear: { id: activeYear.id } };
            if (teacher) {
                where.courseOffering = { teacher: { id: teacher.id } };
            }
            return await this.scheduleRepository.find({
                where,
                relations: ['courseOffering', 'courseOffering.classroom', 'courseOffering.teacher', 'courseOffering.subject', 'academicYear'],
                order: { dayOfWeek: 'ASC', startTime: 'ASC' }
            });
        } catch (error) {
            // If no academic year exists, return all schedules
            const where: any = {};
            if (teacher) {
                where.courseOffering = { teacher: { id: teacher.id } };
            }
            return await this.scheduleRepository.find({
                where,
                relations: ['courseOffering', 'courseOffering.classroom', 'courseOffering.teacher', 'courseOffering.subject', 'academicYear'],
                order: { dayOfWeek: 'ASC', startTime: 'ASC' }
            });
        }
    }

    async findSchedulesByClassroom(classroomId: string): Promise<Schedule[]> {
         return await this.scheduleRepository.find({
            where: { courseOffering: { classroom: { id: classroomId } } },
            relations: ['courseOffering', 'courseOffering.classroom', 'courseOffering.teacher', 'courseOffering.subject'],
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

        // Note: courseId is now courseOfferingId
        const grade = this.studentGradeRepository.create({
            ...createStudentGradeDto,
            teacher,
            student: { id: createStudentGradeDto.studentId } as User,
            classroom,
            academicYear: classroom.academicYear,
            courseOffering: createStudentGradeDto.courseId ? { id: createStudentGradeDto.courseId } as any : null,
            courseOfferingId: createStudentGradeDto.courseId,
        });
        return await this.studentGradeRepository.save(grade);
    }

    async createStudentGradesBulk(teacher: User, createStudentGradeDtos: CreateStudentGradeDto[]): Promise<StudentGrade[]> {
        if (!createStudentGradeDtos.length) return [];
        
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
                     courseOffering: dto.courseId ? { id: dto.courseId } as any : null,
                     courseOfferingId: dto.courseId,
                 }));
             }
        }
        
        return await this.studentGradeRepository.save(grades);
    }

    async findStudentGrades(studentId: string): Promise<StudentGrade[]> {
        return await this.studentGradeRepository.find({
            where: { student: { id: studentId } },
            relations: ['classroom', 'courseOffering', 'courseOffering.subject', 'teacher'],
            order: { date: 'DESC' }
        });
    }

    async findClassroomGrades(classroomId: string): Promise<StudentGrade[]> {
        return await this.studentGradeRepository.find({
            where: { classroom: { id: classroomId } },
            relations: ['student', 'courseOffering', 'courseOffering.subject', 'teacher'],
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
        // Find student's classroom through ClassEnrollment
        const enrollment = await this.classEnrollmentRepository.findOne({
            where: { studentId },
            relations: ['classroom']
        });

        if (!enrollment || !enrollment.classroom) {
            return [];
        }

        return await this.findSchedulesByClassroom(enrollment.classroom.id);
    }

    // Classroom Student Management Methods
    async assignStudentToClassroom(classroomId: string, studentId: string): Promise<Classroom> {
        const classroom = await this.findOneClassroom(classroomId);
        
        // Check if student exists and is a student
        const student = await this.userRepository.findOne({
            where: { id: studentId }
        });
        
        if (!student) {
            throw new NotFoundException('Student not found');
        }

        if (!student.roles.includes(Role.STUDENT)) {
            throw new BadRequestException('User is not a student');
        }

        // Check if student is already enrolled in this classroom
        const existingEnrollment = await this.classEnrollmentRepository.findOne({
            where: { classroomId, studentId }
        });

        if (existingEnrollment) {
            throw new BadRequestException('Student is already enrolled in this classroom');
        }

        // Create enrollment
        const enrollment = this.classEnrollmentRepository.create({
            classroom,
            classroomId,
            student,
            studentId,
        });
        await this.classEnrollmentRepository.save(enrollment);
        
        return this.findOneClassroom(classroomId);
    }

    async removeStudentFromClassroom(classroomId: string, studentId: string): Promise<Classroom> {
        const classroom = await this.findOneClassroom(classroomId);
        
        const enrollment = await this.classEnrollmentRepository.findOne({
            where: { classroomId, studentId }
        });
        
        if (!enrollment) {
            throw new NotFoundException('Student not found in this classroom');
        }

        await this.classEnrollmentRepository.remove(enrollment);
        
        return this.findOneClassroom(classroomId);
    }

    async getAvailableStudents(classroomId: string): Promise<User[]> {
        // Get all students
        const allStudents = await this.userRepository.find({
            where: { roles: Not(IsNull()) },
            relations: ['studentProfile'],
            order: {
                firstName: 'ASC',
            }
        });

        // Filter students with STUDENT role
        const students = allStudents.filter(user => user.roles.includes(Role.STUDENT));

        // Get enrolled student IDs for this classroom
        const enrollments = await this.classEnrollmentRepository.find({
            where: { classroomId },
            select: ['studentId']
        });
        const enrolledIds = new Set(enrollments.map(e => e.studentId));

        // Return students not enrolled in this classroom
        return students.filter(s => !enrolledIds.has(s.id));
    }

    async getClassroomStudents(classroomId: string): Promise<User[]> {
        const enrollments = await this.classEnrollmentRepository.find({
            where: { classroomId },
            relations: ['student', 'student.studentProfile']
        });

        return enrollments.map(e => e.student);
    }

    async getClassroomStats(): Promise<any> {
        const activeYear = await this.findActiveAcademicYear();
        
        const classrooms = await this.classroomRepository.find({
            where: { academicYear: { id: activeYear.id } },
            relations: ['gradeLevel']
        });

        const totalClasses = classrooms.length;
        
        // Count students per classroom using ClassEnrollment
        let totalStudents = 0;
        let emptyClasses = 0;

        for (const classroom of classrooms) {
            const studentCount = await this.classEnrollmentRepository.count({
                where: { classroomId: classroom.id }
            });
            totalStudents += studentCount;
            if (studentCount === 0) {
                emptyClasses++;
            }
        }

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
