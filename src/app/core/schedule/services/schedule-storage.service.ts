import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ApiDataService } from '../../api/services/api-data.service';
import type { BlockedSlot } from '../models/blocked-slot.model';

@Injectable({ providedIn: 'root' })
export class ScheduleStorageService {
  private readonly apiData = inject(ApiDataService);

  async getBlockedSlots(doctorUserId: string): Promise<BlockedSlot[]> {
    this.apiData.invalidateCache('blockedSlots');
    const all = await firstValueFrom(this.apiData.loadBlockedSlots());
    return (all[doctorUserId] ?? []).sort((a, b) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) {
        return dateCmp;
      }
      return (a.timeSlot ?? '').localeCompare(b.timeSlot ?? '');
    });
  }

  async addBlockedSlot(input: Omit<BlockedSlot, 'id' | 'createdAt'>): Promise<BlockedSlot> {
    return firstValueFrom(this.apiData.createBlockedSlot(input));
  }

  async removeBlockedSlot(_doctorUserId: string, id: string): Promise<void> {
    await firstValueFrom(this.apiData.deleteBlockedSlot(id));
  }

  async isBlocked(doctorUserId: string, date: string, timeSlot: string): Promise<boolean> {
    const blocks = (await this.getBlockedSlots(doctorUserId)).filter((b) => b.date === date);
    if (blocks.some((b) => b.timeSlot === null)) {
      return true;
    }
    return blocks.some((b) => b.timeSlot === timeSlot);
  }
}
