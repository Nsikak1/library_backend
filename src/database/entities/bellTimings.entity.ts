import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity()
export class BellTimings {
  @PrimaryColumn({ unique: true })
  hash: string;
  @CreateDateColumn()
  created_at: Date;
  @Column()
  schedule: string; // JSON string representation of the schedule
}
