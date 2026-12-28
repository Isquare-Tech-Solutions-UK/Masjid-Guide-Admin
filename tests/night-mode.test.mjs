import assert from 'node:assert/strict';
import test from 'node:test';
import { nightFajr } from '../src/lib/tv-preview.ts';

const rows = [
  { key: 'isha', jamaah: '20:15', begins: '20:00' },
  { key: 'fajr', jamaah: '05:45', begins: '05:00' },
];

test('night preview starts 150 minutes after Isha Jama’ah and ends one hour before Fajr Adhan', () => {
  assert.equal(nightFajr(rows, '22:44'), null);
  assert.equal(nightFajr(rows, '22:45'), '05:45');
  assert.equal(nightFajr(rows, '03:59'), '05:45');
  assert.equal(nightFajr(rows, '04:00'), null);
});

test('late Isha can start night mode after midnight, falling back to begins times', () => {
  const summer = [{ key: 'isha', begins: '23:15' }, { key: 'fajr', begins: '03:30' }];
  assert.equal(nightFajr(summer, '23:59'), null);
  assert.equal(nightFajr(summer, '01:45'), '03:30');
  assert.equal(nightFajr(summer, '02:30'), null);
  assert.equal(nightFajr([], '01:00'), null);
});

test('short nights do not activate the clock during the day', () => {
  const short = [{ key: 'isha', jamaah: '23:15' }, { key: 'fajr', begins: '02:30' }];
  assert.equal(nightFajr(short, '12:00'), null);
  assert.equal(nightFajr(short, '01:45'), null);
});
