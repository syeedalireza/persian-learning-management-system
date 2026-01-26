import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CoursesService } from './courses.service';
import { Course } from './entities/course.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Courses')
@Controller('courses')
export class CoursesController {
    constructor(private readonly coursesService: CoursesService) { }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.TEACHER)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a new course', description: 'Create course (Admin/Teacher only)' })
    @ApiResponse({ status: 201, description: 'Course created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    create(@Request() req, @Body() createCourseDto: Partial<Course>) {
        return this.coursesService.create(createCourseDto, req.user);
    }

    @Get()
    @ApiOperation({ summary: 'Get all courses', description: 'Retrieve all available courses' })
    @ApiResponse({ status: 200, description: 'Courses retrieved successfully' })
    findAll() {
        return this.coursesService.findAll();
    }

    @Get('teacher/stats')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.TEACHER)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get teacher statistics', description: 'Get course statistics for the authenticated teacher' })
    @ApiResponse({ status: 200, description: 'Statistics retrieved' })
    @ApiResponse({ status: 403, description: 'Forbidden - Teacher role required' })
    getInstructorStats(@Request() req) {
        return this.coursesService.getInstructorStats(req.user);
    }

    @Get('my-courses')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get my courses', description: 'Get courses for current user (as teacher or student)' })
    @ApiResponse({ status: 200, description: 'Courses retrieved' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async findMyCourses(@Request() req) {
        if (req.user.roles?.includes(Role.TEACHER)) {
            return this.coursesService.findAllByInstructor(req.user);
        }
        return this.coursesService.findMyCourses(req.user);
    }

    @Post(':id/enroll')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Enroll in course', description: 'Student enrolls in a course' })
    @ApiParam({ name: 'id', description: 'Course ID' })
    @ApiResponse({ status: 200, description: 'Enrolled successfully' })
    @ApiResponse({ status: 400, description: 'Already enrolled or course full' })
    @ApiResponse({ status: 404, description: 'Course not found' })
    enroll(@Request() req, @Param('id') id: string) {
        return this.coursesService.enroll(req.user, id);
    }

    @Get(':id/progress')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get course progress', description: 'Get student progress in a specific course' })
    @ApiParam({ name: 'id', description: 'Course ID' })
    @ApiResponse({ status: 200, description: 'Progress retrieved' })
    @ApiResponse({ status: 404, description: 'Course not found' })
    getProgress(@Request() req, @Param('id') id: string) {
        return this.coursesService.getProgress(req.user, id);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get course by ID', description: 'Retrieve detailed course information' })
    @ApiParam({ name: 'id', description: 'Course UUID' })
    @ApiResponse({ status: 200, description: 'Course found' })
    @ApiResponse({ status: 404, description: 'Course not found' })
    findOne(@Param('id') id: string) {
        return this.coursesService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.TEACHER)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update course', description: 'Update course information' })
    @ApiParam({ name: 'id', description: 'Course UUID' })
    @ApiResponse({ status: 200, description: 'Course updated' })
    @ApiResponse({ status: 404, description: 'Course not found' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    update(@Param('id') id: string, @Body() updateCourseDto: Partial<Course>) {
        return this.coursesService.update(id, updateCourseDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Delete course', description: 'Delete a course (Admin only)' })
    @ApiParam({ name: 'id', description: 'Course UUID' })
    @ApiResponse({ status: 200, description: 'Course deleted' })
    @ApiResponse({ status: 404, description: 'Course not found' })
    @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
    remove(@Param('id') id: string) {
        return this.coursesService.remove(id);
    }
}
