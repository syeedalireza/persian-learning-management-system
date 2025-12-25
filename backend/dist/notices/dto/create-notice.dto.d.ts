import { NoticeType } from '../entities/notice.entity';
import { Role } from '../../common/enums/role.enum';
export declare class CreateNoticeDto {
    title: string;
    content?: string;
    type: NoticeType;
    imageUrl?: string;
    isVisible?: boolean;
    priority?: number;
    startDate?: Date;
    endDate?: Date;
    targetRoles?: Role[];
}
