import { AddressType, SplitTree } from '../models/split-tree.models';
import { SplitDraftService } from './split-draft.service';

describe('SplitDraftService', () => {
  let service: SplitDraftService;
  const tree: SplitTree = {
    root: {
      id: 'root',
      name: 'Public Split',
      parentId: null,
      basisPoints: 10000,
      isSplitXCH: true,
      recipients: [
        { id: 'one', name: 'One', address: 'xch1one', addressType: AddressType.FIXED_WALLET, basisPoints: 10000 },
      ],
      children: [],
    },
  };

  beforeEach(() => {
    localStorage.clear();
    service = new SplitDraftService();
  });

  afterEach(() => localStorage.clear());

  it('saves and restores a tree with the example amount', () => {
    service.save(tree, 42.5);
    const restored = service.load();
    expect(restored?.tree.root.name).toBe('Public Split');
    expect(restored?.exampleAmount).toBe(42.5);
  });

  it('returns null for a malformed draft', () => {
    localStorage.setItem(service.storageKey, '{bad json');
    expect(service.load()).toBeNull();
  });

  it('rejects a structurally invalid persisted tree', () => {
    localStorage.setItem(service.storageKey, JSON.stringify({
      tree: { root: { id: 42, name: null, basisPoints: 'all', recipients: {}, children: [] } },
      exampleAmount: 10,
    }));
    expect(service.load()).toBeNull();
  });

  it('clears the saved draft', () => {
    service.save(tree, 10);
    service.clear();
    expect(service.load()).toBeNull();
  });
});
