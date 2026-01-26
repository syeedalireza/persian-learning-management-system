import { Controller, Post, Body, Patch, Param, Delete, UseGuards, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { LessonsService } from './lessons.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LessonFiltersDto } from './dto/lesson-filters.dto';

@ApiTags('Lessons')
@Controller('lessons')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class LessonsController {
    constructor(private readonly lessonsService: LessonsService) {}

    @Get()
    @Roles(Role.ADMIN, Role.TEACHER)
    findAll(@Query() filters: LessonFiltersDto) {
        return this.lessonsService.findAll(filters);
    }

    @Get('stats')
    @Roles(Role.ADMIN, Role.TEACHER)
    getStats() {
        return this.lessonsService.getStats();
    }

    @Get(':id')
    @Roles(Role.ADMIN, Role.TEACHER)
    findOne(@Param('id') id: string) {
        return this.lessonsService.findOne(id);
    }

    @Get(':id/schedules')
    @Roles(Role.ADMIN, Role.TEACHER)
    getSchedules(@Param('id') id: string) {
        return this.lessonsService.getSchedules(id);
    }

    @Post()
    @Roles(Role.ADMIN, Role.TEACHER)
    create(@Body() createLessonDto: CreateLessonDto) {
        return this.lessonsService.create(createLessonDto);
    }

    @Post(':id/schedules')
    @Roles(Role.ADMIN, Role.TEACHER)
    addSchedule(@Param('id') id: string, @Body() scheduleData: { dayOfWeek: string; startTime: string; endTime: string }) {
        return this.lessonsService.addSchedule(id, scheduleData);
    }

    @Patch(':id')
    @Roles(Role.ADMIN, Role.TEACHER)
    update(@Param('id') id: string, @Body() updateLessonDto: UpdateLessonDto) {
        return this.lessonsService.update(id, updateLessonDto);
    }

    @Delete(':id')
    @Roles(Role.ADMIN)
    remove(@Param('id') id: string) {
        return this.lessonsService.remove(id);
    }

    @Delete(':lessonId/schedules/:scheduleId')
    @Roles(Role.ADMIN, Role.TEACHER)
    removeSchedule(@Param('lessonId') lessonId: string, @Param('scheduleId') scheduleId: string) {
        return this.lessonsService.removeSchedule(scheduleId);
    }

    @Post(':id/duplicate')
    @Roles(Role.ADMIN, Role.TEACHER)
    duplicate(@Param('id') id: string, @Body() data: { gradeLevelId?: number; teacherId?: string; classroomId?: string }) {
        return this.lessonsService.duplicate(id, data);
    }

    @Delete('bulk')
    @Roles(Role.ADMIN)
    bulkDelete(@Body() body: { ids: string[] }) {
        return this.lessonsService.bulkDelete(body.ids);
    }
}

