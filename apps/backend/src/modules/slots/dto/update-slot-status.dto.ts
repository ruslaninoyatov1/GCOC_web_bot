import { IsIn } from 'class-validator';

const slotStatuses = ['available', 'reserved', 'active', 'maintenance', 'closed'] as const;

export class UpdateSlotStatusDto {
  @IsIn(slotStatuses)
  status!: (typeof slotStatuses)[number];
}
