/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
     100-00-01   1     2024.12.10     OFFSHORE-ARMAND       Initial Draft
     100-00-02   1     2025.04.11     OFFSHORE-ARMAND       for Scout message
		 100-00-02   2     2025.04.15     OFFSHORE-ARMAND       for Scout message
		 100-00-02   1     2025.04.24     OFFSHORE-ARMAND       for Scout message
*******************************************************************************/

export interface IContactList {
  company: string;
  channel_key: string;
  messageType: string;
  receiverCode: string;
  userType: string;
  lastMessage: string;
  getTimeAgo: string;
  profilePictureUrl: string;
  name: string;
  unreadCount: string;
  isSeen: number;
  id: number;
  scoutStatus: number;
  scoutMsgIsLock: number;
  setDeleted: boolean;

  position: string;
  isSubAccount: number;
}

export interface IMessageContact {
  channel_key: string;
  receiver: string; // Adjust based on your ID type
  name: string;
  profilePictureUrl: string;
  company: string;
  messageType: number; // Or enum if you're using one
  scoutStatus?: number; // Optional, relevant if messageType === SCOUT
  isStarred: boolean | number; // You’re normalizing this later
  isUnread: boolean | number;
  lastMessage?: string; // Optional: for preview in list
  lastMessageTime?: string; // Optional: for time display
  historyId?: number; // Optional: based on your `contactInfo.historyId`
}

export interface IContactInfo {
  id: number;
  channel_key: string;
  messageType: string;
  receiverCode: string;
  userType: string;
  getTimeAgo: string;
  profilePictureUrl: string;
  name: string;
  unreadCount: string;
  isSeen: number;
  company: string;
  position: string;
  StarredCount: number;

  isStarred: boolean;
  isUnread: boolean;
  scoutStatus: number;
}
export interface IMessageList {
  id: number;
  channel_key: string;
  messageType: string;
  senderCode: string;
  receiverCode: string;
  userType: string;
  strmessage: string;
  getTimeAgo: string;
  profilePictureUrl: string;
  name: string;
}
