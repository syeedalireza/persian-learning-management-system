import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Patch, 
    Param, 
    Delete, 
    UseGuards,
    HttpCode,
    HttpStatus 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Teachers')
@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN) // فقط ادمین دسترسی دارد
@ApiBearerAuth('JWT-auth')
export class TeachersController {
    constructor(private readonly teachersService: TeachersService) {}

    @Get()
    @ApiOperation({ 
        summary: 'Get all teachers',
        description: 'Retrieve complete list of teachers with their profiles'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Teachers retrieved successfully'
    })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
    findAll() {
        return this.teachersService.findAll();
    }

    @Get('statistics')
    @ApiOperation({ 
        summary: 'Get teachers statistics',
        description: 'Retrieve aggregated statistics about teachers (total, active, by degree, etc.)'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Statistics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                totalTeachers: { type: 'number', example: 30 },
                activeTeachers: { type: 'number', example: 28 },
                inactiveTeachers: { type: 'number', example: 2 },
                degreeGroups: { 
                    type: 'object',
                    example: { 'کارشناسی': 10, 'کارشناسی ارشد': 15, 'دکتری': 5 }
                }
            }
        }
    })
    getStatistics() {
        return this.teachersService.getStatistics();
    }

    @Get(':id')
    @ApiOperation({ 
        summary: 'Get teacher by ID',
        description: 'Retrieve detailed information of a specific teacher'
    })
    @ApiParam({ name: 'id', description: 'Teacher UUID', type: 'string' })
    @ApiResponse({ status: 200, description: 'Teacher found' })
    @ApiResponse({ status: 404, description: 'Teacher not found' })
    findOne(@Param('id') id: string) {
        return this.teachersService.findOne(id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ 
        summary: 'Create a new teacher',
        description: 'Create teacher account with profile information'
    })
    @ApiResponse({ status: 201, description: 'Teacher created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
    @ApiResponse({ status: 409, description: 'Conflict - email or personnel code already exists' })
    create(@Body() createTeacherDto: CreateTeacherDto) {
        return this.teachersService.create(createTeacherDto);
    }

    @Patch(':id')
    @ApiOperation({ 
        summary: 'Update teacher',
        description: 'Update teacher information'
    })
    @ApiParam({ name: 'id', description: 'Teacher UUID' })
    @ApiResponse({ status: 200, description: 'Teacher updated successfully' })
    @ApiResponse({ status: 404, description: 'Teacher not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    update(@Param('id') id: string, @Body() updateTeacherDto: UpdateTeacherDto) {
        return this.teachersService.update(id, updateTeacherDto);
    }

    @Delete(':id')
    @ApiOperation({ 
        summary: 'Deactivate teacher',
        description: 'Soft delete - marks teacher as inactive'
    })
    @ApiParam({ name: 'id', description: 'Teacher UUID' })
    @ApiResponse({ status: 200, description: 'Teacher deactivated successfully' })
    @ApiResponse({ status: 404, description: 'Teacher not found' })
    remove(@Param('id') id: string) {
        return this.teachersService.remove(id);
    }
}

