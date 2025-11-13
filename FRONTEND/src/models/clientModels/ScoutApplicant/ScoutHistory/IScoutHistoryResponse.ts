import { da } from "node_modules/@fullcalendar/core/internal-common";

export interface IScoutHistoryResponse{
    id: number;
    tempApplicantId: string;
    applicantId: string;
    applicantName: string,
    emailType: string;
    scoutSubject: string;
    scoutMessage: string;
    sentDate: Date;
    responseStatus: string;
    scoutAction: number;
    sender: string;
    scheduledEmail: Date | null;
    historyAttachments: IScoutHistoryFiles[] | null
}

export interface IScoutHistoryFiles{
    id: number;
    historyId: number;
    file: string;
    fileType: string;
    fileSize: string;
}

export interface IscoutHistoryDownloadFiles{
    id: number;
}