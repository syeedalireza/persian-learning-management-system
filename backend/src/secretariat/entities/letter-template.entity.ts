import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('letter_templates')
export class LetterTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ nullable: true })
  category: string;
}

