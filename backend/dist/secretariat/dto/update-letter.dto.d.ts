import { LetterPriority, LetterStatus, LetterType } from "../entities/letter.entity";
export declare class UpdateLetterDto {
    type?: LetterType;
    subject?: string;
    senderName?: string;
    recipientName?: string;
    body?: string;
    priority?: LetterPriority;
    status?: LetterStatus;
    attachmentPath?: string;
}
