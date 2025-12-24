import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('indicator_books')
export class IndicatorBook {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  year: number;

  @Column({ default: 0 })
  lastNumber: number;

  @Column({ default: '{year}/{typeCode}/{number}' })
  format: string;
}


