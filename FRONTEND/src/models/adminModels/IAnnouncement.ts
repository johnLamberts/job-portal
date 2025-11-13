export interface IAnnouncement {
  id: number;
  title: string;
  user: string;
  attachmentPath: string;
  attachmentFileExtension: string;
  attachmentFileName: string;
  content: string;
  postDate: string;
  postTime: string;
  expiredDate: string;
  expiredDateTime: string;
}

export interface IUpdateAnnouncement {
  Id: number;
  title: string;
  user: string[];
  file: File;
  content: string;
  postDate: string;
  postTime: string;
  expiredDate: string;
  expiredDateTime: string;
}

export interface IAnnouncementCount {
  activeAnnouncementCount: number;
  clientAnnouncementCount: number;
  applicantAnnouncementCount: number;
  websiteAnnouncementCount: number; //landing page
}
