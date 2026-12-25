/** Связываем числа, разряды сумм и единицы; ввод пользователя не изменяем. */
export const numberText = (text: string) => text.replace(/(\d)[ \u202f]+(?=[\dА-Яа-яЁёA-Za-z%₽°])/g, '$1\u00a0').replace(/ ·(?= )/g, '\u00a0·');
