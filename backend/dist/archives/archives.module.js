"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArchivesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const archives_service_1 = require("./archives.service");
const archives_controller_1 = require("./archives.controller");
const archive_entity_1 = require("./entities/archive.entity");
const document_entity_1 = require("./entities/document.entity");
const archive_folder_entity_1 = require("./entities/archive-folder.entity");
const physical_location_entity_1 = require("./entities/physical-location.entity");
const files_module_1 = require("../files/files.module");
let ArchivesModule = class ArchivesModule {
};
exports.ArchivesModule = ArchivesModule;
exports.ArchivesModule = ArchivesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                archive_entity_1.Archive,
                document_entity_1.Document,
                archive_folder_entity_1.ArchiveFolder,
                physical_location_entity_1.PhysicalLocation
            ]),
            files_module_1.FilesModule,
        ],
        controllers: [archives_controller_1.ArchivesController],
        providers: [archives_service_1.ArchivesService],
        exports: [archives_service_1.ArchivesService],
    })
], ArchivesModule);
//# sourceMappingURL=archives.module.js.map