import { Injectable, inject } from '@angular/core';

import { ApiDataService } from '../../api/services/api-data.service';
import type { BlockedSlot } from '../models/blocked-slot.model';

const STORAGE_PREFIX = 'healthcare_blocked_slots_';

@Injectable({ providedIn: 'root' })
export class ScheduleStorageService {
  private readonly apiData = inject(ApiDataService);
  private seededDoctors = new Set<string>();
  getBlockedSlots(doctorUserId: string): BlockedSlot[] {
    return this.readAll(doctorUserId).sort((a, b) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) {
        return dateCmp;
      }
      return (a.timeSlot ?? '').localeCompare(b.timeSlot ?? '');
    });
  }

  addBlockedSlot(
    input: Omit<BlockedSlot, 'id' | 'createdAt'>,
  ): BlockedSlot {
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

  removeBlockedSlot(doctorUserId: string, id: string): void {
    const all = this.readAll(doctorUserId).filter((s) => s.id !== id);
    this.persist(doctorUserId, all);
  }

  isBlocked(doctorUserId: string, date: string, timeSlot: string): boolean {
    const blocks = this.readAll(doctorUserId).filter((b) => b.date === date);
    if (blocks.some((b) => b.timeSlot === null)) {
      return true;
    }
    return blocks.some((b) => b.timeSlot === timeSlot);
  }

  private readAll(doctorUserId: string): BlockedSlot[] {
    this.ensureSeeded(doctorUserId);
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

  private ensureSeeded(doctorUserId: string): void {
    if (this.seededDoctors.has(doctorUserId)) {
      return;
    }
    const key = `${STORAGE_PREFIX}${doctorUserId}`;
    if (!localStorage.getItem(key)) {
      const seed = this.apiData.getBlockedSlotsSeed()[doctorUserId] ?? [];
      if (seed.length > 0) {
        localStorage.setItem(key, JSON.stringify(seed));
      }
    }
    this.seededDoctors.add(doctorUserId);
  }

  private persist(doctorUserId: string, slots: BlockedSlot[]): void {
    localStorage.setItem(`${STORAGE_PREFIX}${doctorUserId}`, JSON.stringify(slots));
  }
}
