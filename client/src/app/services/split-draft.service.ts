import { Injectable } from '@angular/core';
import { AddressType, SplitNode, SplitTree } from '../models/split-tree.models';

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
      if (raw.length > 1_000_000) return null;
      const draft = JSON.parse(raw) as Partial<SplitDraft>;
      if (!draft.tree?.root || !Number.isFinite(draft.exampleAmount) || !this.isValidNode(draft.tree.root)) return null;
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

  private isValidNode(node: unknown, depth = 0, count = { value: 0 }): node is SplitNode {
    if (!node || typeof node !== 'object' || depth > 20 || ++count.value > 500) return false;
    const candidate = node as Record<string, unknown>;
    if (
      typeof candidate['id'] !== 'string' ||
      typeof candidate['name'] !== 'string' ||
      !Number.isInteger(candidate['basisPoints']) ||
      (candidate['parentId'] !== null && typeof candidate['parentId'] !== 'string') ||
      !Array.isArray(candidate['recipients']) ||
      !Array.isArray(candidate['children'])
    ) return false;

    const recipientsValid = candidate['recipients'].every((recipient) => {
      if (!recipient || typeof recipient !== 'object') return false;
      const item = recipient as Record<string, unknown>;
      return typeof item['id'] === 'string' &&
        typeof item['name'] === 'string' &&
        typeof item['address'] === 'string' &&
        Object.values(AddressType).includes(item['addressType'] as AddressType) &&
        Number.isInteger(item['basisPoints']);
    });

    return recipientsValid && candidate['children'].every((child) => this.isValidNode(child, depth + 1, count));
  }
}
