import { MedicalRecord } from '../contract/medical';
export function medicalSeed(doctor: string): MedicalRecord {
  return {
    documents: [
      { id: 'extract', title: 'Выписка после визита', category: 'Выписки', digitization: 'Оцифровано', text: 'Демо-выписка. Визит завершён; вопросы переданы личному врачу.' },
      { id: 'lab', title: 'Бланк анализов', category: 'Анализы', digitization: 'Ожидает оцифровки', text: 'Демо-бланк. Результаты ещё не перенесены в карту.' },
      { id: 'archive', title: 'Прошлая выписка', category: 'Архив', digitization: 'Оцифровано', text: 'Демонстрационный архив документа.' },
    ],
    readings: [0, 1, 2].flatMap(i => [
      { id: `p${i}`, metric: 'pressure' as const, value: 120 + i * 2, second: 80 + i, at: new Date(Date.now() - (2 - i) * 86400000).toISOString() },
      { id: `s${i}`, metric: 'sugar' as const, value: 5 + i / 10, at: new Date(Date.now() - (2 - i) * 86400000).toISOString() },
      { id: `w${i}`, metric: 'weight' as const, value: 70 + i / 10, at: new Date(Date.now() - (2 - i) * 86400000).toISOString() },
    ]),
    medicines: [{ name: 'Демо-препарат А (не назначение)', schedule: 'Утром, по демо-листу назначений', prescribed_by: doctor }],
    prevention: [
      { year: 2026, title: 'Плановое обследование', status: 'Дату уточняет куратор' },
      { year: 2026, title: 'Прививки: сверка сертификата', status: 'Сведения ожидаются' },
      { year: 2027, title: 'Обсуждение плана обследований и прививок', status: 'Запланировано обсуждение с врачом' },
    ],
  };
}
