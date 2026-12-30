// Run with node --experimental-strip-types --test tests/desktop.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, initialCalculation } from '../src/lib/calculator.ts';
import { searchRows } from '../src/lib/search.ts';

const enter = (...keys) => keys.reduce(calculate, initialCalculation).display;
test('calculator follows standard sequential arithmetic and repeated equals', () => {
  assert.equal(enter(...'12+3*4='), '60');
  assert.equal(enter(...'12+*3='), '36');
  assert.equal(enter(...'2+3==='), '11');
  assert.equal(enter(...'7.5/2='), '3.75');
  assert.equal(enter(...'0.1+0.2='), '0.3');
  assert.equal(enter(...'1..2+3=8'), '8');
  assert.equal(enter(...'7*9', '√', '+', '1', '='), '22');
});
test('percentages use the correct base', () => {
  assert.equal(enter(...'200+10%='), '220');
  assert.equal(enter(...'200-10%='), '180');
  assert.equal(enter(...'200*10%='), '20');
  assert.equal(enter(...'200/10%='), '2000');
  assert.equal(enter(...'25%'), '0.25');
});
test('calculator handles memory, entry corrections, and errors', () => {
  assert.equal(enter('4', 'MS', '2', 'M+', 'C', '5', '+', 'MR', '='), '11');
  assert.equal(enter('4', 'MS', 'MC', 'MR'), '0');
  assert.equal(enter('4', '+', '8', 'CE', '3', '='), '7');
  assert.equal(enter('4', '+', '+/-', '2', '='), '2');
  assert.equal(enter('3', '+/-', 'Backspace'), '0');
  assert.equal(enter('0', '1/x'), 'Cannot divide by zero');
  assert.equal(enter(...'8/0='), 'Cannot divide by zero');
  assert.equal(enter(...'8/0+3+1='), '4');
  assert.equal(enter('9', '+/-', '√'), 'Invalid input');
});
test('search respects filters, wildcards, folder preferences and sort direction', () => {
  const rows = [
    { name: 'XP.jpg', folder: 'Images', group: 'media', size: '12 KB', type: 'Image' },
    { name: 'XP demo.mp4', folder: 'Videos', group: 'media', size: '2 MB', type: 'Video' },
    { name: 'Calculator', folder: 'Programs', group: 'projects', size: '—', type: 'Program', keywords: 'calc' },
  ];
  const find = (query, filters = {}, sensitive = false, folders = true, desc = false) =>
    searchRows(rows, { scope: 'all', query, ...filters }, sensitive, folders, 'size', desc).map(r => r.name);
  assert.deepEqual(find('xp', { scope: 'media' }), ['XP.jpg', 'XP demo.mp4']);
  assert.deepEqual(find('xp', {}, true), []);
  assert.deepEqual(find('*.mp4'), ['XP demo.mp4']);
  assert.deepEqual(find('images', {}, false, false), []);
  assert.deepEqual(find('images'), ['XP.jpg']);
  assert.deepEqual(find('*.*', { folder: 'Programs' }), ['Calculator']);
  assert.deepEqual(find('', { scope: 'media' }, false, true, true), ['XP demo.mp4', 'XP.jpg']);
});
