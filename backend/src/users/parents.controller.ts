import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ParentsService } from './parents.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Parents')
@Controller('users/parents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.MANAGER)
@ApiBearerAuth('JWT-auth')
export class ParentsController {
    constructor(private readonly parentsService: ParentsService) {}

    @Post()
    @ApiOperation({ summary: 'Create parent account', description: 'Create parent user with family relationships' })
    @ApiResponse({ status: 201, description: 'Parent created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    create(@Body() createParentDto: CreateUserDto) {
        return this.parentsService.create(createParentDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all parents', description: 'Retrieve paginated list of parents' })
    @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
    @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
    @ApiQuery({ name: 'search', required: false, type: String })
    @ApiResponse({ status: 200, description: 'Parents retrieved' })
    findAll(
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10,
        @Query('search') search: string = '',
    ) {
        return this.parentsService.findAll(Number(page), Number(limit), search);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get parent by ID', description: 'Retrieve parent details with children' })
    @ApiParam({ name: 'id', description: 'Parent UUID' })
    @ApiResponse({ status: 200, description: 'Parent found' })
    @ApiResponse({ status: 404, description: 'Parent not found' })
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

