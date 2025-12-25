import { SchoolService } from './school.service';
import { CreateGradeLevelDto } from './dto/create-grade-level.dto';
import { UpdateGradeLevelDto } from './dto/update-grade-level.dto';
import { CreateClassroomDto } from './dto/create-classroom.dto';
import { UpdateClassroomDto } from './dto/update-classroom.dto';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { CreateStudentGradeDto } from './dto/create-student-grade.dto';
import { SchoolSettings } from './entities/school-settings.entity';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { CreateDisciplineLogDto } from './dto/create-discipline-log.dto';
export declare class SchoolController {
    private readonly schoolService;
    constructor(schoolService: SchoolService);
    getSettings(): Promise<Record<string, string>>;
    updateSettings(settings: Record<string, string>): Promise<SchoolSettings[]>;
    uploadLogo(file: Express.Multer.File): Promise<{
        message: string;
        logoUrl: string;
    }>;
    uploadFavicon(file: Express.Multer.File): Promise<{
        message: string;
        faviconUrl: string;
    }>;
    createDisciplineLog(createDisciplineLogDto: CreateDisciplineLogDto): Promise<import("./entities/discipline-log.entity").DisciplineLog>;
    findStudentDiscipline(studentId: string): Promise<import("./entities/discipline-log.entity").DisciplineLog[]>;
    createAcademicYear(createAcademicYearDto: CreateAcademicYearDto): Promise<import("./entities/academic-year.entity").AcademicYear>;
    findAllAcademicYears(): Promise<import("./entities/academic-year.entity").AcademicYear[]>;
    findActiveAcademicYear(): Promise<import("./entities/academic-year.entity").AcademicYear>;
    updateAcademicYear(id: string, updateAcademicYearDto: UpdateAcademicYearDto): Promise<import("./entities/academic-year.entity").AcademicYear>;
    removeAcademicYear(id: string): Promise<void>;
    createGradeLevel(createGradeLevelDto: CreateGradeLevelDto): Promise<import("./entities/grade-level.entity").GradeLevel>;
    findAllGradeLevels(): Promise<import("./entities/grade-level.entity").GradeLevel[]>;
    findOneGradeLevel(id: string): Promise<import("./entities/grade-level.entity").GradeLevel>;
    updateGradeLevel(id: string, updateGradeLevelDto: UpdateGradeLevelDto): Promise<import("./entities/grade-level.entity").GradeLevel>;
    removeGradeLevel(id: string): Promise<void>;
    createClassroom(createClassroomDto: CreateClassroomDto): Promise<import("./entities/classroom.entity").Classroom>;
    findAllClassrooms(): Promise<import("./entities/classroom.entity").Classroom[]>;
    findOneClassroom(id: string): Promise<import("./entities/classroom.entity").Classroom>;
    updateClassroom(id: string, updateClassroomDto: UpdateClassroomDto): Promise<import("./entities/classroom.entity").Classroom>;
    removeClassroom(id: string): Promise<void>;
    createSchedule(req: any, createScheduleDto: CreateScheduleDto): Promise<import("./entities/schedule.entity").Schedule>;
    findAllSchedules(req: any): Promise<import("./entities/schedule.entity").Schedule[]>;
    findSchedulesByClassroom(classroomId: string): Promise<import("./entities/schedule.entity").Schedule[]>;
    findStudentSchedule(studentId: string): Promise<import("./entities/schedule.entity").Schedule[]>;
    removeSchedule(id: string): Promise<void>;
    createStudentGrade(req: any, createStudentGradeDto: CreateStudentGradeDto): Promise<import("./entities/student-grade.entity").StudentGrade>;
    createStudentGradesBulk(req: any, createStudentGradeDtos: CreateStudentGradeDto[]): Promise<import("./entities/student-grade.entity").StudentGrade[]>;
    findClassroomGrades(classroomId: string): Promise<import("./entities/student-grade.entity").StudentGrade[]>;
    findStudentGrades(studentId: string): Promise<import("./entities/student-grade.entity").StudentGrade[]>;
    assignStudentToClassroom(classroomId: string, body: {
        studentId: string;
    }): Promise<import("./entities/classroom.entity").Classroom>;
    removeStudentFromClassroom(classroomId: string, studentId: string): Promise<import("./entities/classroom.entity").Classroom>;
    getAvailableStudents(classroomId: string): Promise<import("../users/entities/user.entity").User[]>;
    getClassroomStats(): Promise<any>;
}
