import { Injectable } from '@angular/core';
import { SplitTree } from '../models/split-tree.models';

export interface SplitDraft {
  tree: SplitTree;
  exampleAmount: number;
}

@Injectable({ providedIn: 'root' })
export class SplitDraftService {
  readonly storageKey = 'ifstt.public-draft.v1';

  save(tree: SplitTree, exampleAmount: number): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify({ tree, exampleAmount }));
    } catch {
      // Calculations remain usable when storage is blocked or full.
    }
  }

  load(): SplitDraft | null {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return null;
      const draft = JSON.parse(raw) as Partial<SplitDraft>;
      if (!draft.tree?.root || typeof draft.exampleAmount !== 'number') return null;
      return draft as SplitDraft;
    } catch {
      return null;
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch {
      // Starting a fresh in-memory split still works without storage access.
    }
  }
}
