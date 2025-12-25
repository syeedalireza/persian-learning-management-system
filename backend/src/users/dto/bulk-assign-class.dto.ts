import { IsArray, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class BulkAssignClassDto {
    @IsArray()
    @IsUUID('4', { each: true })
    @IsNotEmpty()
    studentIds: string[];

    @IsUUID()
    @IsNotEmpty()
    classroomId: string;
}

