export interface ISpecialCamapaignDto {
  packageValidityInMonths: string;
  packages: IPackage[];
}

export interface IPackage {
  id: number;
  packageValidityInMonths: string;
  specialCampaignId: number;
  promoTitle: string;
  promoStock: string;
  purchaseLimit: number;
  promoStartDate: string;
  promoStartTime: string | undefined;
  promoEndDate: string;
  promoEndTime: string | undefined;
  newPrice: number;
  jobAdCredits: number;
  videoAdCredits: number;
  bannerAdCredits: number;
  scoutEmailCredits: number;
  originalPrice: number;
  discount: number;
  vat: number;
  sellingPoints: string[];
  isExpired: string | undefined;
  createDate: string;
}

export interface ICreateSpecialCampaign {
  packageValidityInMonths: string;
  specialCampaignId?: number;
  promoTitle: string;
  promoStock: string;
  purchaseLimit: number;
  promoStartDate: string;
  promoStartTime: string;
  promoEndDate: string;
  promoEndTime: string;
  newPrice: number;
  jobAdCredits: number;
  videoAdCredits: number;
  bannerAdCredits: number;
  scoutEmailCredits: number;
  originalPrice: number;
  discount: number;
  vat: number;
  sellingPoints: string[];
}

export interface IUpdateSpecialCampaign {
  updatePromoTitle: string;
  updateNewPrice: number;
  updateJobAdCredits: number;
  updateVideoAdCredits: number;
  updateBannerAdCredits: number;
  updateEmailCredits: number;
  updateVat: number;
  updateSellingPoints: string;
  updateReflectToClient: boolean;
  updateSchedulePlanToUpdate: Date;
}

export interface ReactivateSpecialCampaign {
  specialCampaignId: number;
  packageValidityInMonths: string;
  promoStartDate: string;
  promoStartTime: string;
  promoEndDate: string;
  promoEndTime: string;
}
