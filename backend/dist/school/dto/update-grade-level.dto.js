"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateGradeLevelDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_grade_level_dto_1 = require("./create-grade-level.dto");
class UpdateGradeLevelDto extends (0, mapped_types_1.PartialType)(create_grade_level_dto_1.CreateGradeLevelDto) {
}
exports.UpdateGradeLevelDto = UpdateGradeLevelDto;
//# sourceMappingURL=update-grade-level.dto.js.map