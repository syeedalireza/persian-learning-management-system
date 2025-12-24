import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Letter } from './letter.entity';

export enum RelationType {
  REPLY = 'REPLY',       // Bazgasht
  FOLLOW_UP = 'FOLLOW_UP', // Peiro
  REFERENCE = 'REFERENCE', // Atf
}

@Entity('letter_relations')
export class LetterRelation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Letter, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parentLetterId' })
  parentLetter: Letter;

  @Column()
  parentLetterId: string;

  @ManyToOne(() => Letter, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'childLetterId' })
  childLetter: Letter;

  @Column()
  childLetterId: string;

  @Column({
    type: 'enum',
    enum: RelationType,
  })
  relationType: RelationType;
}


