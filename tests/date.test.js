import test from 'node:test';
import assert from 'node:assert/strict';
import { dateKey, dateOffset, lastSevenDays, statsHistoryStart } from '../src/lib/date.js';

test('dateKey preserva o calendário local no formato ISO', () => {
  assert.equal(dateKey(new Date(2024, 0, 9, 12)), '2024-01-09');
});

test('dateOffset atravessa meses, anos e ano bissexto', () => {
  assert.equal(dateOffset(1, '2024-03-01'), '2024-02-29');
  assert.equal(dateOffset(1, '2025-03-01'), '2025-02-28');
  assert.equal(dateOffset(1, '2025-01-01'), '2024-12-31');
});

test('lastSevenDays retorna sete datas consecutivas em ordem', () => {
  assert.deepEqual(lastSevenDays('2024-01-03'), [
    '2023-12-28', '2023-12-29', '2023-12-30',
    '2023-12-31', '2024-01-01', '2024-01-02', '2024-01-03'
  ]);
});

test('statsHistoryStart recua 366 dias', () => {
  assert.equal(statsHistoryStart('2024-03-01'), '2023-03-01');
});

test('dateOffset rejeita referências e deslocamentos inválidos', () => {
  assert.throws(() => dateOffset(1.5, '2024-03-01'), TypeError);
  assert.throws(() => dateOffset(1, '2024-02-30'), RangeError);
});
