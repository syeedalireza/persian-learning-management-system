import { Letter } from './letter.entity';
export declare class LetterAttachment {
    id: string;
    originalName: string;
    filePath: string;
    mimeType: string;
    size: number;
    letter: Letter;
    letterId: string;
}
