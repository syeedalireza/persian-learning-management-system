import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { Course } from './entities/course.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('courses')
export class CoursesController {
    constructor(private readonly coursesService: CoursesService) { }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.TEACHER)
    create(@Request() req, @Body() createCourseDto: Partial<Course>) {
        return this.coursesService.create(createCourseDto, req.user);
    }

    @Get()
    findAll() {
        return this.coursesService.findAll();
    }

    @Get('teacher/stats')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.TEACHER)
    getInstructorStats(@Request() req) {
        return this.coursesService.getInstructorStats(req.user);
    }

    @Get('my-courses')
    @UseGuards(JwtAuthGuard)
    async findMyCourses(@Request() req) {
        if (req.user.roles?.includes(Role.TEACHER)) {
            return this.coursesService.findAllByInstructor(req.user);
        }
        return this.coursesService.findMyCourses(req.user);
    }

    @Post(':id/enroll')
    @UseGuards(JwtAuthGuard)
    enroll(@Request() req, @Param('id') id: string) {
        return this.coursesService.enroll(req.user, id);
    }

    @Get(':id/progress')
    @UseGuards(JwtAuthGuard)
    getProgress(@Request() req, @Param('id') id: string) {
        return this.coursesService.getProgress(req.user, id);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.coursesService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.TEACHER)
    update(@Param('id') id: string, @Body() updateCourseDto: Partial<Course>) {
        return this.coursesService.update(id, updateCourseDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    remove(@Param('id') id: string) {
        return this.coursesService.remove(id);
    }
}
