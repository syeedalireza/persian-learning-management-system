import { LetterPriority, LetterStatus, LetterType, LetterConfidentiality } from "../entities/letter.entity";
import { RelationType } from "../entities/letter-relation.entity";
export declare class CreateLetterDto {
    type: LetterType;
    subject: string;
    senderName?: string;
    recipientName?: string;
    receiverUserId?: string;
    body: string;
    priority?: LetterPriority;
    confidentiality?: LetterConfidentiality;
    status?: LetterStatus;
    attachmentPath?: string;
    isOfficial?: boolean;
    headerType?: string;
    parentLetterId?: string;
    relationType?: RelationType;
}
