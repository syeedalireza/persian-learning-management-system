"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateStudentGradeDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_student_grade_dto_1 = require("./create-student-grade.dto");
class UpdateStudentGradeDto extends (0, mapped_types_1.PartialType)(create_student_grade_dto_1.CreateStudentGradeDto) {
}
exports.UpdateStudentGradeDto = UpdateStudentGradeDto;
//# sourceMappingURL=update-student-grade.dto.js.map