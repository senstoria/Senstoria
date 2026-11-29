import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveSharedDisplayName } from './storySharingN13.ts';
import { isValidUsername, normalizeUsername, stageUsernameChange } from './username.ts';

test('normalizes before validating username format', () => {
  assert.equal(normalizeUsername('  RaNi_12  '), 'rani_12');
  for (const value of ['a_2', 'a'.repeat(20), normalizeUsername('  RaNi_12  ')]) {
    assert.equal(isValidUsername(value), true, value);
  }
  for (const value of ['', 'ab', 'a'.repeat(21), '1abc', '_abc', 'Abc', 'a-b', 'a b', 'éva', '@rani', 'rani\n']) {
    assert.equal(isValidUsername(value), false, value);
  }
});

test('shared author prefers the handle for visible profiles and stays anonymous for private profiles', () => {
  assert.equal(resolveSharedDisplayName('everyone', 'Rani', 'rani_12'), '@rani_12');
  assert.equal(resolveSharedDisplayName('members', null, 'rani_12'), '@rani_12');
  assert.equal(resolveSharedDisplayName('private', 'Rani', 'rani_12'), null);
  assert.equal(resolveSharedDisplayName('everyone', ' Rani '), 'Rani');
  assert.equal(resolveSharedDisplayName('everyone', null), null);
});

test('initial claim and rename stage writes in order; unchanged handles stage nothing', () => {
  const calls: string[] = [];
  const writes = {
    claim: (value: string) => calls.push(`claim ${value}`),
    updateProfile: (value: string) => calls.push(`update ${value}`),
    release: (value: string) => calls.push(`release ${value}`),
  };
  stageUsernameChange('rani', undefined, writes);
  assert.deepEqual(calls.splice(0), ['claim rani', 'update rani']);
  stageUsernameChange('rani_12', 'rani', writes);
  assert.deepEqual(calls.splice(0), ['claim rani_12', 'update rani_12', 'release rani']);
  stageUsernameChange('rani_12', 'rani_12', writes);
  assert.deepEqual(calls, []);
});
