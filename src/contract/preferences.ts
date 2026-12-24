export type NotificationEvent = 'visit' | 'approval' | 'report';
export type NotificationChannel = 'telegram' | 'whatsapp' | 'push';
export type Notifications = Record<NotificationEvent, Record<NotificationChannel, boolean>>;
export interface PreferencesApi {
  getNotifications(): Promise<Notifications>;
  setNotification(event: NotificationEvent, channel: NotificationChannel, enabled: boolean): Promise<Notifications>;
  getVisitSlots(taskId: string): Promise<string[]>;
  rescheduleVisit(taskId: string, slot: string, previous: string): Promise<import('./types').Task>;
}
