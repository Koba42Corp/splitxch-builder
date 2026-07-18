import { AddressType, SplitTree } from '../models/split-tree.models';
import { SplitPresentationService } from './split-presentation.service';

describe('SplitPresentationService', () => {
  let service: SplitPresentationService;
  let tree: SplitTree;

  beforeEach(() => {
    service = new SplitPresentationService();
    tree = {
      root: {
        id: 'root',
        name: 'Studio Revenue',
        parentId: null,
        basisPoints: 10000,
        isSplitXCH: true,
        feeBasisPoints: 25,
        recipients: [
          { id: 'artist', name: 'Artist', address: 'xch1artist', addressType: AddressType.FIXED_WALLET, basisPoints: 6000 },
        ],
        children: [
          {
            id: 'team',
            name: 'Team',
            parentId: 'root',
            basisPoints: 4000,
            isSplitXCH: true,
            feeBasisPoints: 25,
            recipients: [
              { id: 'producer', name: 'Producer', address: 'xch1producer', addressType: AddressType.FIXED_WALLET, basisPoints: 10000 },
            ],
            children: [],
          },
        ],
      },
    };
  });

  it('summarizes recipients, split nodes, and nesting depth', () => {
    expect(service.getTreeMetrics(tree)).toEqual({ recipients: 2, splitNodes: 2, maxDepth: 2 });
  });

  it('reports allocated and remaining basis points for a node', () => {
    expect(service.getAllocation(tree.root)).toEqual({ allocatedBasisPoints: 10000, remainingBasisPoints: 0 });
    tree.root.recipients![0].basisPoints = 5500;
    expect(service.getAllocation(tree.root)).toEqual({ allocatedBasisPoints: 9500, remainingBasisPoints: 500 });
  });

  it('calculates effective recipient amounts after fees at each split', () => {
    const rows = service.getRecipientPresentation(tree, 10);
    expect(rows.length).toBe(2);
    expect(rows[0]).toEqual(jasmine.objectContaining({ name: 'Artist', address: 'xch1artist', percentage: 59.1, amount: 5.91 }));
    expect(rows[1]).toEqual(jasmine.objectContaining({ name: 'Producer', address: 'xch1producer', percentage: 38.809, amount: 3.8809 }));
  });

  it('uses a clear draft label for placeholder wallet addresses', () => {
    tree.root.recipients![0].address = 'xch1...';
    const rows = service.getRecipientPresentation(tree, 10);
    expect(rows[0].addressLabel).toBe('Wallet address needed');
  });

  it('keeps recipients separate when draft wallet placeholders match', () => {
    tree.root.children = [];
    tree.root.recipients = [
      { id: 'one', name: 'One', address: 'xch1...', addressType: AddressType.FIXED_WALLET, basisPoints: 5000 },
      { id: 'two', name: 'Two', address: 'xch1...', addressType: AddressType.FIXED_WALLET, basisPoints: 5000 },
    ];
    const rows = service.getRecipientPresentation(tree, 10);
    expect(rows.map((row) => row.name)).toEqual(['One', 'Two']);
    expect(rows[0].percentage).toBe(49.25);
    expect(rows[1].percentage).toBe(49.25);
  });
});
