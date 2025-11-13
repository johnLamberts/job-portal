export type IAdvertiseRequest = {
  id?: number;
  companyName: string;
  industry: string;
  location: string;
  contactPersonName: string;
  contactNumber: string;
  emailAddress: string;
  planType: "Standard" | "Customized";
  additionalRequest?: string;
  budgetRange: {
    currencyId: string;
    budgetTo: number;
    budgetFrom: number;
  };
  advertiseRequestFeatures: Array<IAdvertiseRequestFeature>;
  reCaptchaToken: string;
};

export type IAdvertiseRequestFeature = {
  id?: number;
  advertiseRequestID?: number;
  featureName: string;
  featureDuration: string;
};
