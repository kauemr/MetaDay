export const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const today = () => dateKey(new Date());

export const dateOffset = (days, reference = today()) => {
  if (!Number.isInteger(days)) {
    throw new TypeError('O deslocamento de dias precisa ser um número inteiro.');
  }

  const date = new Date(`${reference}T12:00:00`);
  if (Number.isNaN(date.getTime()) || dateKey(date) !== reference) {
    throw new RangeError('A data de referência precisa estar no formato YYYY-MM-DD.');
  }

  date.setDate(date.getDate() - days);
  return dateKey(date);
};

export const lastSevenDays = (reference = today()) =>
  Array.from({ length: 7 }, (_, index) => dateOffset(6 - index, reference));

export const statsHistoryStart = (reference = today()) => dateOffset(366, reference);
