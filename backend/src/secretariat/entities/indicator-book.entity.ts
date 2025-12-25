import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

@Entity('indicator_books')
@Unique(['year', 'category'])
export class IndicatorBook {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  year: number;

  @Column({ default: 'GENERAL' })
  category: string;

  @Column({ default: 0 })
  lastNumber: number;

  @Column({ default: '{year}/{typeCode}/{number}' })
  format: string;
}


