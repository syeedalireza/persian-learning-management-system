import { Controller, Get, Post, Body, Param, Delete, UseGuards, UseInterceptors, UploadedFile, Query, Request } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ArchivesService } from './archives.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { CreateLocationDto } from './dto/create-location.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('archives')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ArchivesController {
    constructor(private readonly archivesService: ArchivesService) {}

    // --- Documents ---
    @Post('documents')
    @Roles(Role.ADMIN, Role.MANAGER)
    @UseInterceptors(FileInterceptor('file'))
    createDocument(@Body() createDocumentDto: CreateDocumentDto, @UploadedFile() file: Express.Multer.File, @Request() req) {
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

    // --- Folders ---
    @Post('folders')
    @Roles(Role.ADMIN, Role.MANAGER)
    createFolder(@Body() createFolderDto: CreateFolderDto) {
        return this.archivesService.createFolder(createFolderDto);
    }

    @Get('folders')
    @Roles(Role.ADMIN, Role.MANAGER)
    findAllFolders() {
        return this.archivesService.findAllFolders();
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
