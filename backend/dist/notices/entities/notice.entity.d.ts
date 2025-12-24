import { User } from '../../users/entities/user.entity';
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
    author: User;
    authorId: string;
    createdAt: Date;
    updatedAt: Date;
}
