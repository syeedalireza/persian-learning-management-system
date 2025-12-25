import { User } from '../../users/entities/user.entity';
import { Role } from '../../common/enums/role.enum';
export declare enum NoticeType {
    BANNER = "banner",
    ANNOUNCEMENT = "announcement"
}
export declare class Notice {
    id: number;
    title: string;
    content: string;
    type: NoticeType;
    imageUrl: string;
    isVisible: boolean;
    priority: number;
    startDate: Date;
    endDate: Date;
    targetRoles: Role[];
    author: User;
    authorId: string;
    createdAt: Date;
    updatedAt: Date;
}
