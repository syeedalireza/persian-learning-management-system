import { Controller, Post, Body, Patch, Param, Delete, UseGuards, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { SectionsService } from './sections.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Sections')
@Controller('sections')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.TEACHER)
@ApiBearerAuth('JWT-auth')
export class SectionsController {
    constructor(private readonly sectionsService: SectionsService) {}

    @Post()
    create(@Body() body: { courseId: string; title: string }) {
        return this.sectionsService.create(body.courseId, body.title);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() body: { title: string }) {
        return this.sectionsService.update(id, body.title);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.sectionsService.remove(id);
    }
    
    @Put(':id/reorder')
    reorder(@Param('id') id: string, @Body() body: { order: number }) {
        return this.sectionsService.reorder(id, body.order);
    }
}

