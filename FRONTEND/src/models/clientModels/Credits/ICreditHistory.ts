export interface ICreditHistoryResponse {
  id: number;
  creditTransactionId: number;
  creditTransaction: ICreditTransactionInCreditHistoryResponse;
  orderId: number;
  orderType: string;
  creditType: string;
  qty: number;
  createDate: string;
}

export interface ICreditTransactionInCreditHistoryResponse {
  id: number;
  jobAdCredits: number;
  scoutEmailCredits: number;
  bannerAdCredits: number;
  videoAdCredits: number;
}

export interface ICreditConsumedSummary {
  jobAdCreditsConsumed: number;
  scoutEmailCreditsConsumed: number;
  bannerAdCreditsConsumed: number;
  videoAdCreditsConsumed: number;
}

export interface ICreditHistoryFilters {
  purchasedUsed: string[];
  consumedOn: string[];
}
