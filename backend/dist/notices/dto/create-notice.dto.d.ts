import { NoticeType } from '../entities/notice.entity';
export declare class CreateNoticeDto {
    title: string;
    content?: string;
    type: NoticeType;
    imageUrl?: string;
    isVisible?: boolean;
    priority?: number;
}
