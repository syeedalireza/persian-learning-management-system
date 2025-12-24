import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArchivesService } from './archives.service';
import { ArchivesController } from './archives.controller';
import { Archive } from './entities/archive.entity';
import { Document } from './entities/document.entity';
import { ArchiveFolder } from './entities/archive-folder.entity';
import { PhysicalLocation } from './entities/physical-location.entity';
import { FilesModule } from '../files/files.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Archive,
            Document,
            ArchiveFolder,
            PhysicalLocation
        ]),
        FilesModule,
    ],
    controllers: [ArchivesController],
    providers: [ArchivesService],
    exports: [ArchivesService],
})
export class ArchivesModule {}
