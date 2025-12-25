import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Letter } from './letter.entity';

@Entity('letter_attachments')
export class LetterAttachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  originalName: string;

  @Column()
  filePath: string;

  @Column()
  mimeType: string;

  @Column({ nullable: true })
  size: number;

  @ManyToOne(() => Letter, letter => letter.attachments, { onDelete: 'CASCADE' })
  letter: Letter;

  @Column()
  letterId: string;
}

