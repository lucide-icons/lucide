import { describe, expect, it } from 'vitest';
import { resolveMetadataExtends } from './resolveMetadataExtends.ts';
import { type IconMetadata } from '../../build-icons/types.ts';

const icon = (metadata: Partial<IconMetadata>): IconMetadata =>
  ({ tags: [], categories: [], contributors: [], ...metadata }) as IconMetadata;

describe('resolveMetadataExtends with baseMetadata', () => {
  const groups = { off: ['off', 'disabled'] };

  const createBaseMetadata = () => ({
    user: icon({ tags: ['person', 'account'], categories: ['account'], contributors: ['alice'] }),
    'user-plus': icon({ tags: ['$extends:user', 'add'], contributors: ['$extends:user', 'bob'] }),
  });

  it('resolves markers that point to base icons, without returning the base icons', async () => {
    const result = await resolveMetadataExtends(
      {
        'user-nurse': icon({
          tags: ['$extends:user-plus', 'nurse', '$group:off'],
          categories: ['$extends:user', 'medical'],
          contributors: ['$extends:user', 'carol'],
        }),
      },
      { groups, baseMetadata: createBaseMetadata() },
    );

    expect(Object.keys(result)).toEqual(['user-nurse']);
    expect(result['user-nurse'].tags).toEqual([
      'person',
      'account',
      'add',
      'nurse',
      'off',
      'disabled',
    ]);
    expect(result['user-nurse'].categories).toEqual(['account', 'medical']);
    expect(result['user-nurse'].contributors).toEqual(['alice', 'carol']);
  });

  it('resolves markers between icons of the same set', async () => {
    const result = await resolveMetadataExtends(
      {
        'user-nurse': icon({ tags: ['$extends:user', 'nurse'] }),
        'user-nurse-plus': icon({ tags: ['$extends:user-nurse', 'add'] }),
      },
      { baseMetadata: createBaseMetadata() },
    );

    expect(result['user-nurse-plus'].tags).toEqual(['person', 'account', 'nurse', 'add']);
  });

  it('prefers an icon of the set over a base icon with the same name', async () => {
    const result = await resolveMetadataExtends(
      {
        user: icon({ tags: ['lab-user'] }),
        'user-nurse': icon({ tags: ['$extends:user'] }),
      },
      { baseMetadata: createBaseMetadata() },
    );

    expect(result['user-nurse'].tags).toEqual(['lab-user']);
  });

  it('throws for an icon that exists in neither set', async () => {
    await expect(
      resolveMetadataExtends(
        { 'user-nurse': icon({ tags: ['$extends:missing'] }) },
        { baseMetadata: createBaseMetadata() },
      ),
    ).rejects.toThrow("Icon 'user-nurse' extends non-existent icon 'missing'.");
  });

  it('still throws for base icons when no baseMetadata is given', async () => {
    await expect(
      resolveMetadataExtends({ 'user-nurse': icon({ tags: ['$extends:user'] }) }),
    ).rejects.toThrow("Icon 'user-nurse' extends non-existent icon 'user'.");
  });
});
