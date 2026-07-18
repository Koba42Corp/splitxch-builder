import { bech32m } from '@scure/base';
import { AddressType, BasisPointsUtils, SplitTree } from '../models/split-tree.models';
import { SplitTreeService } from './split-tree.service';

describe('SplitTreeService validation', () => {
  let service: SplitTreeService;

  const treeWithAddress = (address: string): SplitTree => ({
    root: {
      id: 'root',
      name: 'Main Split',
      parentId: null,
      basisPoints: BasisPointsUtils.MAX_BASIS_POINTS,
      isSplitXCH: true,
      recipients: [{
        id: 'recipient',
        name: 'Recipient',
        address,
        addressType: AddressType.FIXED_WALLET,
        basisPoints: BasisPointsUtils.MAX_BASIS_POINTS,
      }],
      children: [],
    },
  });

  beforeEach(() => {
    service = new SplitTreeService();
  });

  it('rejects a nonempty string that is not a valid XCH wallet address', () => {
    const result = service.validateTree(treeWithAddress('not-a-wallet'));
    expect(result.valid).toBeFalse();
    expect(result.errors).toContain('Invalid XCH address for recipient Recipient in Main Split');
  });

  it('accepts a checksum-valid XCH wallet address', () => {
    const address = bech32m.encode('xch', bech32m.toWords(new Uint8Array(32)), 90);
    const result = service.validateTree(treeWithAddress(address));
    expect(result.valid).toBeTrue();
  });
});
