import { LetterPriority, LetterStatus, LetterType, LetterConfidentiality } from "../entities/letter.entity";
import { RelationType } from "../entities/letter-relation.entity";

export class CreateLetterDto {
  type: LetterType;
  subject: string;
  senderName?: string;
  recipientName?: string; // For external
  receiverUserId?: string; // For internal
  body: string;
  priority?: LetterPriority;
  confidentiality?: LetterConfidentiality;
  status?: LetterStatus;
  attachmentPath?: string;
  isOfficial?: boolean;
  headerType?: string;
  
  // For relations
  parentLetterId?: string;
  relationType?: RelationType;
}
