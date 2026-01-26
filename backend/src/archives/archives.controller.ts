import { Controller, Get, Post, Body, Param, Delete, UseGuards, UseInterceptors, UploadedFile, Query, Request, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { ArchivesService } from './archives.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { CreateLocationDto } from './dto/create-location.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Archives')
@Controller('archives')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class ArchivesController {
    constructor(private readonly archivesService: ArchivesService) {}

    // --- Documents ---
    @Post('documents')
    @Roles(Role.ADMIN, Role.MANAGER)
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: (req, file, cb) => {
                const uploadPath = './uploads/archives';
                if (!existsSync(uploadPath)) {
                    mkdirSync(uploadPath, { recursive: true });
                }
                cb(null, uploadPath);
            },
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `doc-${uniqueSuffix}${extname(file.originalname)}`);
            },
        }),
        limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    }))
    createDocument(@Body() createDocumentDto: CreateDocumentDto, @UploadedFile() file: Express.Multer.File, @Request() req) {
        if (!file) throw new BadRequestException('File is required');
        // req.user might be different depending on auth strategy (sub vs userId)
        // Adjust based on typical NestJS JWT strategy: usually req.user.userId or req.user.id
        const user = { id: req.user.userId } as any; 
        return this.archivesService.createDocument(createDocumentDto, file, user);
    }

    @Get('documents')
    @Roles(Role.ADMIN, Role.MANAGER)
    findAllDocuments(@Query() query: any) {
        return this.archivesService.findAllDocuments(query);
    }

    @Get('documents/:id')
    @Roles(Role.ADMIN, Role.MANAGER)
    findOneDocument(@Param('id') id: string) {
        return this.archivesService.findOneDocument(id);
    }

    @Delete('documents/:id')
    @Roles(Role.ADMIN, Role.MANAGER)
    removeDocument(@Param('id') id: string) {
        return this.archivesService.removeDocument(id);
    }

    // --- Folders ---
    @Post('folders')
    @Roles(Role.ADMIN, Role.MANAGER)
    createFolder(@Body() createFolderDto: CreateFolderDto) {
        return this.archivesService.createFolder(createFolderDto);
    }

    @Get('folders')
    @Roles(Role.ADMIN, Role.MANAGER)
    findAllFolders(@Query('parentId') parentId?: string) {
        return this.archivesService.findAllFolders(parentId);
    }

    // --- Locations ---
    @Post('locations')
    @Roles(Role.ADMIN, Role.MANAGER)
    createLocation(@Body() createLocationDto: CreateLocationDto) {
        return this.archivesService.createLocation(createLocationDto);
    }

    @Get('locations')
    @Roles(Role.ADMIN, Role.MANAGER)
    findAllLocations() {
        return this.archivesService.findAllLocations();
    }

    // --- Legacy Endpoints (Optional/Cleanup) ---
    // Keeping basic findAll/remove if needed for backward compat or general listing
    @Delete(':id')
    @Roles(Role.ADMIN)
    remove(@Param('id') id: string) {
        return this.archivesService.remove(id);
    }
}
