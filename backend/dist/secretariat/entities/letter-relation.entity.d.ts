import { Letter } from './letter.entity';
export declare enum RelationType {
    REPLY = "REPLY",
    FOLLOW_UP = "FOLLOW_UP",
    REFERENCE = "REFERENCE"
}
export declare class LetterRelation {
    id: string;
    parentLetter: Letter;
    parentLetterId: string;
    childLetter: Letter;
    childLetterId: string;
    relationType: RelationType;
}
