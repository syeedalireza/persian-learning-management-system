import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ParentsService } from './parents.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('users/parents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.MANAGER)
export class ParentsController {
    constructor(private readonly parentsService: ParentsService) {}

    @Post()
    create(@Body() createParentDto: CreateUserDto) {
        return this.parentsService.create(createParentDto);
    }

    @Get()
    findAll(
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10,
        @Query('search') search: string = '',
    ) {
        return this.parentsService.findAll(Number(page), Number(limit), search);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.parentsService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateData: any) {
        return this.parentsService.update(id, updateData);
    }

    @Post(':id/students')
    assignStudents(
        @Param('id') parentId: string,
        @Body('studentIds') studentIds: string[],
    ) {
        return this.parentsService.assignStudents(parentId, studentIds);
    }

    @Delete(':id/students/:studentId')
    removeStudent(
        @Param('id') parentId: string,
        @Param('studentId') studentId: string,
    ) {
        return this.parentsService.removeStudent(parentId, studentId);
    }
}

