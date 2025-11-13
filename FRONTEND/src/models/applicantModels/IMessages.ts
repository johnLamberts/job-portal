export interface IMessages {
  id: number;
  name: string;
  position: string;
  company: string;
  profilePictureUrl: string;
  message: string;
  lastMessageTime?: string;
}
export interface IContact {
  id: number;
  name: string;
  position: string;
  company: string;
  profilePictureUrl: string;
  lastMessage: string;
  lastMessageTime?: string;
  unreadCount?: number;
}