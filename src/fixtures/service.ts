import { Data } from '../contract/types';
export function withService(data: Data): Data {
  data.service = Object.fromEntries(data.patients.map(p => [p.id, p.consent === 'accepted' ? {
    expenses: [{ id: 'subscription-demo', date: '2026-11-01', title: 'Подписка за ноябрь', rub: 50000 }],
    reports: [{ month: 'Ноябрь 2026', text: `${p.name}: Состоялось знакомство с командой, составлен план заботы.` },
      { month: 'Октябрь 2026', text: `${p.name}: Собраны вопросы для личного врача.` }],
  } : { expenses: [], reports: [] }]));
  return data;
}
