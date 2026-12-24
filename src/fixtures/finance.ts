import { FinanceRecord, RightsRecord } from '../contract/finance';
export const financeSeed = (): FinanceRecord => ({ subscription: 'care', family_count: 0,
  discounts: [{ month: 'Октябрь', rub: 2800 }, { month: 'Ноябрь', rub: 2800 }, { month: 'Декабрь', rub: 2800 }] });
export const rightsSeed = (): RightsRecord['documents'] => [
  { id: 'demo-contract', title: 'Договор оказания услуг · демо', signed_at: '2026-10-01T08:00:00Z', confirmation: 'Подтверждено по SMS' },
  { id: 'demo-consent', title: 'Инфор­мированное добровольное согласие (ИДС) · демо', signed_at: '2026-10-01T08:05:00Z', confirmation: 'Подтверждено по SMS' },
];
