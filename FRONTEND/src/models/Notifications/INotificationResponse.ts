export interface INotificationResponse {
  id: number;
  category: string;
  title: string;
  content: string;
  createdDate: string;
  actionLink: string;
  groupId?: number;
  isRead: boolean;
}
