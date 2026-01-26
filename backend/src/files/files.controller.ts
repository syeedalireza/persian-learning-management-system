import { Controller, Post, Get, Delete, Param, Query, UseInterceptors, UploadedFile, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesService } from './files.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Files')
@Controller('files')
export class FilesController {
    constructor(private readonly filesService: FilesService) { }

    @Post('upload')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.TEACHER)
    @UseInterceptors(FileInterceptor('file'))
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Upload file to MinIO', description: 'Upload file to S3-compatible storage' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                }
            }
        }
    })
    @ApiResponse({ status: 201, description: 'File uploaded successfully' })
    @ApiResponse({ status: 400, description: 'Bad request - file missing' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    async uploadFile(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('File is required');
        }
        const savedFile = await this.filesService.uploadFile(file);
        return savedFile;
    }

    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.TEACHER)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get all files', description: 'Retrieve paginated list of uploaded files' })
    @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
    @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
    @ApiQuery({ name: 'search', required: false, type: String })
    @ApiResponse({ status: 200, description: 'Files retrieved' })
    async findAll(
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10,
        @Query('search') search: string = '',
    ) {
        return this.filesService.findAll(Number(page), Number(limit), search);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Delete file', description: 'Delete file from storage and database' })
    @ApiParam({ name: 'id', description: 'File UUID' })
    @ApiResponse({ status: 200, description: 'File deleted' })
    @ApiResponse({ status: 404, description: 'File not found' })
    @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
    async remove(@Param('id') id: string) {
        return this.filesService.remove(id);
    }
}
