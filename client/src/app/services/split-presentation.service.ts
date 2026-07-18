import { Injectable } from '@angular/core';
import { BasisPointsUtils, SplitNode, SplitTree } from '../models/split-tree.models';

export interface TreeMetrics {
  recipients: number;
  splitNodes: number;
  maxDepth: number;
}

export interface NodeAllocation {
  allocatedBasisPoints: number;
  remainingBasisPoints: number;
}

export interface RecipientPresentation {
  name: string;
  address: string;
  addressLabel: string;
  percentage: number;
  amount: number;
}

@Injectable({ providedIn: 'root' })
export class SplitPresentationService {
  getTreeMetrics(tree: SplitTree): TreeMetrics {
    const metrics: TreeMetrics = { recipients: 0, splitNodes: 0, maxDepth: 0 };

    const visit = (node: SplitNode, depth: number): void => {
      metrics.splitNodes += node.isSplitXCH ? 1 : 0;
      metrics.recipients += node.recipients?.length ?? 0;
      metrics.maxDepth = Math.max(metrics.maxDepth, depth);
      node.children?.forEach((child) => visit(child, depth + 1));
    };

    visit(tree.root, 1);
    return metrics;
  }

  getAllocation(node: SplitNode): NodeAllocation {
    const allocatedBasisPoints =
      (node.recipients?.reduce((sum, recipient) => sum + recipient.basisPoints, 0) ?? 0) +
      (node.children?.reduce((sum, child) => sum + child.basisPoints, 0) ?? 0);

    return {
      allocatedBasisPoints,
      remainingBasisPoints: BasisPointsUtils.MAX_BASIS_POINTS - allocatedBasisPoints,
    };
  }

  getRecipientPresentation(tree: SplitTree, exampleAmount: number): RecipientPresentation[] {
    const rows = new Map<string, RecipientPresentation>();
    const safeAmount = Number.isFinite(exampleAmount) && exampleAmount > 0 ? exampleAmount : 0;

    const visit = (node: SplitNode, incomingShare: number): void => {
      const nodeShare = incomingShare * (node.basisPoints / BasisPointsUtils.MAX_BASIS_POINTS);
      const feeRate = node.isSplitXCH
        ? (node.feeBasisPoints ?? BasisPointsUtils.SPLITXCH_FEE_BASIS_POINTS) / BasisPointsUtils.MAX_BASIS_POINTS
        : 0;
      const distributableShare = nodeShare * (1 - feeRate);

      node.recipients?.forEach((recipient) => {
        const effectiveShare = distributableShare * (recipient.basisPoints / BasisPointsUtils.MAX_BASIS_POINTS);
        const key = recipient.address.toLowerCase();
        const existing = rows.get(key);
        const percentage = this.round(effectiveShare * 100, 4);
        const amount = this.round(safeAmount * effectiveShare, 6);

        if (existing) {
          existing.percentage = this.round(existing.percentage + percentage, 4);
          existing.amount = this.round(existing.amount + amount, 6);
        } else {
          rows.set(key, {
            name: recipient.name,
            address: recipient.address,
            addressLabel: this.getAddressLabel(recipient.address),
            percentage,
            amount,
          });
        }
      });

      node.children?.forEach((child) => visit(child, distributableShare));
    };

    visit(tree.root, 1);
    return Array.from(rows.values()).sort((a, b) => b.percentage - a.percentage);
  }

  private getAddressLabel(address: string): string {
    const normalized = address.trim();
    if (!normalized || normalized === 'xch1...' || normalized.startsWith('splitxch_temp_')) {
      return 'Wallet address needed';
    }
    if (normalized.length <= 20) return normalized;
    return `${normalized.slice(0, 10)}…${normalized.slice(-8)}`;
  }

  private round(value: number, places: number): number {
    const factor = 10 ** places;
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }
}
