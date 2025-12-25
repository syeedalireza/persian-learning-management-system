import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ParseArrayPipe, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { SchoolService } from './school.service';
import { CreateGradeLevelDto } from './dto/create-grade-level.dto';
import { UpdateGradeLevelDto } from './dto/update-grade-level.dto';
import { CreateClassroomDto } from './dto/create-classroom.dto';
import { UpdateClassroomDto } from './dto/update-classroom.dto';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { CreateStudentGradeDto } from './dto/create-student-grade.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

import { SchoolSettings } from './entities/school-settings.entity';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { CreateDisciplineLogDto } from './dto/create-discipline-log.dto';

@Controller('school')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SchoolController {
    constructor(private readonly schoolService: SchoolService) {}

    // Settings
    @Get('settings')
    async getSettings() {
        return this.schoolService.getSettings();
    }

    @Patch('settings')
    @Roles(Role.ADMIN)
    async updateSettings(@Body() settings: Record<string, string>) {
        const results: SchoolSettings[] = [];
        for (const [key, value] of Object.entries(settings)) {
            results.push(await this.schoolService.updateSetting(key, value));
        }
        return results;
    }

    @Post('settings/logo')
    @Roles(Role.ADMIN)
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/school',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `logo-${uniqueSuffix}${extname(file.originalname)}`);
            },
        }),
        fileFilter: (req, file, cb) => {
            if (!file.originalname.match(/\.(jpg|jpeg|png|gif|svg)$/)) {
                return cb(new BadRequestException('Only image files are allowed'), false);
            }
            cb(null, true);
        },
        limits: {
            fileSize: 2 * 1024 * 1024, // 2MB
        },
    }))
    async uploadLogo(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('File not found');
        }

        const logoUrl = `/uploads/school/${file.filename}`;
        await this.schoolService.updateSetting('logoUrl', logoUrl);

        return {
            message: 'Logo uploaded successfully',
            logoUrl,
        };
    }

    @Post('settings/favicon')
    @Roles(Role.ADMIN)
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/school',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `favicon-${uniqueSuffix}${extname(file.originalname)}`);
            },
        }),
        fileFilter: (req, file, cb) => {
            if (!file.originalname.match(/\.(jpg|jpeg|png|gif|svg|ico)$/)) {
                return cb(new BadRequestException('Only image or ico files are allowed'), false);
            }
            cb(null, true);
        },
        limits: {
            fileSize: 1 * 1024 * 1024, // 1MB
        },
    }))
    async uploadFavicon(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('File not found');
        }

        const faviconUrl = `/uploads/school/${file.filename}`;
        await this.schoolService.updateSetting('faviconUrl', faviconUrl);

        return {
            message: 'Favicon uploaded successfully',
            faviconUrl,
        };
    }

    // Discipline
    @Post('discipline')
    @Roles(Role.ADMIN, Role.TEACHER, Role.MANAGER)
    createDisciplineLog(@Body() createDisciplineLogDto: CreateDisciplineLogDto) {
        return this.schoolService.createDisciplineLog(createDisciplineLogDto);
    }

    @Get('discipline/student/:studentId')
    @Roles(Role.ADMIN, Role.TEACHER, Role.MANAGER, Role.STUDENT)
    findStudentDiscipline(@Param('studentId') studentId: string) {
        return this.schoolService.findStudentDisciplineLogs(studentId);
    }

    // Academic Years
    @Post('academic-years')
    @Roles(Role.ADMIN)
    createAcademicYear(@Body() createAcademicYearDto: CreateAcademicYearDto) {
        return this.schoolService.createAcademicYear(createAcademicYearDto);
    }

    @Get('academic-years')
    @Roles(Role.ADMIN, Role.TEACHER)
    findAllAcademicYears() {
        return this.schoolService.findAllAcademicYears();
    }

    @Get('academic-years/active')
    @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT)
    findActiveAcademicYear() {
        return this.schoolService.findActiveAcademicYear();
    }

    @Patch('academic-years/:id')
    @Roles(Role.ADMIN)
    updateAcademicYear(@Param('id') id: string, @Body() updateAcademicYearDto: UpdateAcademicYearDto) {
        return this.schoolService.updateAcademicYear(id, updateAcademicYearDto);
    }

    @Delete('academic-years/:id')
    @Roles(Role.ADMIN)
    removeAcademicYear(@Param('id') id: string) {
        return this.schoolService.removeAcademicYear(id);
    }

    // Grade Levels
    @Post('grade-levels')
    @Roles(Role.ADMIN)
    createGradeLevel(@Body() createGradeLevelDto: CreateGradeLevelDto) {
        return this.schoolService.createGradeLevel(createGradeLevelDto);
    }

    @Get('grade-levels')
    @Roles(Role.ADMIN, Role.TEACHER)
    findAllGradeLevels() {
        return this.schoolService.findAllGradeLevels();
    }

    @Get('grade-levels/:id')
    @Roles(Role.ADMIN, Role.TEACHER)
    findOneGradeLevel(@Param('id') id: string) {
        return this.schoolService.findOneGradeLevel(+id);
    }

    @Patch('grade-levels/:id')
    @Roles(Role.ADMIN)
    updateGradeLevel(@Param('id') id: string, @Body() updateGradeLevelDto: UpdateGradeLevelDto) {
        return this.schoolService.updateGradeLevel(+id, updateGradeLevelDto);
    }

    @Delete('grade-levels/:id')
    @Roles(Role.ADMIN)
    removeGradeLevel(@Param('id') id: string) {
        return this.schoolService.removeGradeLevel(+id);
    }

    // Classrooms
    @Post('classrooms')
    @Roles(Role.ADMIN)
    createClassroom(@Body() createClassroomDto: CreateClassroomDto) {
        return this.schoolService.createClassroom(createClassroomDto);
    }

    @Get('classrooms')
    @Roles(Role.ADMIN, Role.TEACHER)
    findAllClassrooms() {
        return this.schoolService.findAllClassrooms();
    }

    @Get('classrooms/:id')
    @Roles(Role.ADMIN, Role.TEACHER)
    findOneClassroom(@Param('id') id: string) {
        return this.schoolService.findOneClassroom(id);
    }

    @Patch('classrooms/:id')
    @Roles(Role.ADMIN)
    updateClassroom(@Param('id') id: string, @Body() updateClassroomDto: UpdateClassroomDto) {
        return this.schoolService.updateClassroom(id, updateClassroomDto);
    }

    @Delete('classrooms/:id')
    @Roles(Role.ADMIN)
    removeClassroom(@Param('id') id: string) {
        return this.schoolService.removeClassroom(id);
    }

    // Schedules
    @Post('schedules')
    @Roles(Role.ADMIN, Role.TEACHER)
    createSchedule(@Request() req, @Body() createScheduleDto: CreateScheduleDto) {
        return this.schoolService.createSchedule(req.user, createScheduleDto);
    }

    @Get('schedules')
    @Roles(Role.ADMIN, Role.TEACHER)
    findAllSchedules(@Request() req) {
        const user = req.user;
        if (user.roles.includes(Role.ADMIN)) {
             return this.schoolService.findAllSchedules(); 
        }
        return this.schoolService.findAllSchedules(user);
    }

    @Get('schedules/classroom/:classroomId')
    @Roles(Role.ADMIN, Role.TEACHER)
    findSchedulesByClassroom(@Param('classroomId') classroomId: string) {
        return this.schoolService.findSchedulesByClassroom(classroomId);
    }

    @Get('schedules/student/:studentId')
    @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT)
    findStudentSchedule(@Param('studentId') studentId: string) {
        return this.schoolService.findStudentSchedule(studentId);
    }

    @Delete('schedules/:id')
    @Roles(Role.ADMIN, Role.TEACHER)
    removeSchedule(@Param('id') id: string) {
        return this.schoolService.removeSchedule(id);
    }

    // Grades
    @Post('grades')
    @Roles(Role.ADMIN, Role.TEACHER)
    createStudentGrade(@Request() req, @Body() createStudentGradeDto: CreateStudentGradeDto) {
        return this.schoolService.createStudentGrade(req.user, createStudentGradeDto);
    }

    @Post('grades/bulk')
    @Roles(Role.ADMIN, Role.TEACHER)
    createStudentGradesBulk(
        @Request() req, 
        @Body(new ParseArrayPipe({ items: CreateStudentGradeDto })) createStudentGradeDtos: CreateStudentGradeDto[]
    ) {
        return this.schoolService.createStudentGradesBulk(req.user, createStudentGradeDtos);
    }

    @Get('grades/classroom/:classroomId')
    @Roles(Role.ADMIN, Role.TEACHER)
    findClassroomGrades(@Param('classroomId') classroomId: string) {
        return this.schoolService.findClassroomGrades(classroomId);
    }
    
    @Get('grades/student/:studentId')
    @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT)
    findStudentGrades(@Param('studentId') studentId: string) {
        // TODO: Ensure student can only see their own grades
        return this.schoolService.findStudentGrades(studentId);
    }

    // Classroom Student Management
    @Post('classrooms/:id/students')
    @Roles(Role.ADMIN)
    assignStudentToClassroom(@Param('id') classroomId: string, @Body() body: { studentId: string }) {
        return this.schoolService.assignStudentToClassroom(classroomId, body.studentId);
    }

    @Delete('classrooms/:id/students/:studentId')
    @Roles(Role.ADMIN)
    removeStudentFromClassroom(@Param('id') classroomId: string, @Param('studentId') studentId: string) {
        return this.schoolService.removeStudentFromClassroom(classroomId, studentId);
    }

    @Get('classrooms/:id/available-students')
    @Roles(Role.ADMIN)
    getAvailableStudents(@Param('id') classroomId: string) {
        return this.schoolService.getAvailableStudents(classroomId);
    }

    // Classroom Statistics
    @Get('classrooms/stats/overview')
    @Roles(Role.ADMIN)
    getClassroomStats() {
        return this.schoolService.getClassroomStats();
    }
}
