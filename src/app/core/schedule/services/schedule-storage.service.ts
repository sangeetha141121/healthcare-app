import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ApiDataService } from '../../api/services/api-data.service';
import type { BlockedSlot } from '../models/blocked-slot.model';

const STORAGE_PREFIX = 'healthcare_blocked_slots_';

@Injectable({ providedIn: 'root' })
export class ScheduleStorageService {
  private readonly apiData = inject(ApiDataService);
  private readonly seededDoctors = new Set<string>();
  private readonly seedPromises = new Map<string, Promise<void>>();

  async getBlockedSlots(doctorUserId: string): Promise<BlockedSlot[]> {
    await this.ensureSeeded(doctorUserId);
    return this.readAll(doctorUserId).sort((a, b) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) {
        return dateCmp;
      }
      return (a.timeSlot ?? '').localeCompare(b.timeSlot ?? '');
    });
  }

  async addBlockedSlot(input: Omit<BlockedSlot, 'id' | 'createdAt'>): Promise<BlockedSlot> {
    await this.ensureSeeded(input.doctorUserId);
    const slot: BlockedSlot = {
      ...input,
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    const all = this.readAll(input.doctorUserId);
    all.push(slot);
    this.persist(input.doctorUserId, all);
    return slot;
  }

  async removeBlockedSlot(doctorUserId: string, id: string): Promise<void> {
    await this.ensureSeeded(doctorUserId);
    const all = this.readAll(doctorUserId).filter((s) => s.id !== id);
    this.persist(doctorUserId, all);
  }

  async isBlocked(doctorUserId: string, date: string, timeSlot: string): Promise<boolean> {
    await this.ensureSeeded(doctorUserId);
    const blocks = this.readAll(doctorUserId).filter((b) => b.date === date);
    if (blocks.some((b) => b.timeSlot === null)) {
      return true;
    }
    return blocks.some((b) => b.timeSlot === timeSlot);
  }

  private async ensureSeeded(doctorUserId: string): Promise<void> {
    if (this.seededDoctors.has(doctorUserId)) {
      return;
    }

    let promise = this.seedPromises.get(doctorUserId);
    if (!promise) {
      promise = (async () => {
        const key = `${STORAGE_PREFIX}${doctorUserId}`;
        if (!localStorage.getItem(key)) {
          const seed = await firstValueFrom(this.apiData.loadBlockedSlots());
          const slots = seed[doctorUserId] ?? [];
          if (slots.length > 0) {
            localStorage.setItem(key, JSON.stringify(slots));
          }
        }
        this.seededDoctors.add(doctorUserId);
      })();
      this.seedPromises.set(doctorUserId, promise);
    }

    await promise;
  }

  private readAll(doctorUserId: string): BlockedSlot[] {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${doctorUserId}`);
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw) as BlockedSlot[];
    } catch {
      localStorage.removeItem(`${STORAGE_PREFIX}${doctorUserId}`);
      return [];
    }
  }

  private persist(doctorUserId: string, slots: BlockedSlot[]): void {
    localStorage.setItem(`${STORAGE_PREFIX}${doctorUserId}`, JSON.stringify(slots));
  }
}
