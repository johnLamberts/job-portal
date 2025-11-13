export interface ICredit {
  id: number;
  clientId: string;
  clientInfo: IClientInfoInCredit;
  order: IOrderInfoInCredit;
  jobAdCredits: number;
  consumedJobAdCredits: number;
  scoutEmailCredits: number;
  consumedScoutEmailCredits: number;
  bannerAdCredits: number;
  consumedBannerAdCredits: number;
  videoAdCredits: number;
  consumedVideoAdCredits: number;
  startDate: string;
  endDate: string;
  createDate: string;
  updateDate?: string;
  remainingJobAdCredits: number;
  remainingScoutEmailCredits: number;
  remainingBannerAdCredits: number;
  remainingVideoAdCredits: number;
}

export interface IClientInfoInCredit {
  id: string;
  email: string;
}

export interface IOrderInfoInCredit {
  id: string;
  orderReferenceId: string;
  paymentsource: string;
  paymentReferenceId: string;
  type: string;
  amount: string;
  monthValidity: number;
}

export interface IActivateCredit {
  id: number;
  activationDate: Date;
}
