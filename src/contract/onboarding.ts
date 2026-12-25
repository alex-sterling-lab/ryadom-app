export interface Launch {
  slots: string[]; exam_slots: string[]; slot: string | null; card_channel: 'whatsapp' | 'telegram' | null;
  photos: number; archives_requested: boolean; consent_at: string | null; exam_at: string | null; approved_at: string | null;
}
export type LaunchAction = { type: 'slot' | 'exam'; value: string } | { type: 'card'; value: 'whatsapp' | 'telegram' } | { type: 'photos' | 'archives' | 'consent' | 'approve' };
export interface OnboardingApi {
  getLaunch(id: string): Promise<Launch | null>;
  updateLaunch(id: string, action: LaunchAction): Promise<Launch>;
}
export const launchDone = (v: Launch) => {
  const first = !!v.slot, second = first && !!v.card_channel;
  const third = second && v.photos > 0 && v.archives_requested && !!v.consent_at;
  const fourth = third && !!v.exam_at;
  return [first, second, third, fourth, fourth && !!v.approved_at];
};
