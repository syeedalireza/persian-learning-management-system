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
import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN) // فقط ادمین دسترسی دارد
export class TeachersController {
    constructor(private readonly teachersService: TeachersService) {}

    /**
     * لیست تمام معلمان
     * GET /teachers
     */
    @Get()
    findAll() {
        return this.teachersService.findAll();
    }

    /**
     * آمار معلمان
     * GET /teachers/statistics
     */
    @Get('statistics')
    getStatistics() {
        return this.teachersService.getStatistics();
    }

    /**
     * جزئیات یک معلم
     * GET /teachers/:id
     */
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.teachersService.findOne(id);
    }

    /**
     * ساخت معلم جدید
     * POST /teachers
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createTeacherDto: CreateTeacherDto) {
        return this.teachersService.create(createTeacherDto);
    }

    /**
     * ویرایش اطلاعات معلم
     * PATCH /teachers/:id
     */
    @Patch(':id')
    update(@Param('id') id: string, @Body() updateTeacherDto: UpdateTeacherDto) {
        return this.teachersService.update(id, updateTeacherDto);
    }

    /**
     * غیرفعال کردن معلم
     * DELETE /teachers/:id
     */
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.teachersService.remove(id);
    }
}

