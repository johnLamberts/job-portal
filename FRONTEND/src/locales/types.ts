export type Language = 'en' | 'ja' | 'ko' | 'zh';

// export interface TranslationSchema {
//   topPage: {
//     title: string;
//     bilingualJob: string;
//     home: string;
//     jobOpenings: string;
//     applicantGuide: string;
//     advertiseWithUs: string;
//     hiringCompanies: string;
//     excitingNews: string;
//     postBilingualJobs: string;
//     login: string;
//     register: string;
//     myPage: string;
//   };
//   home: {
//     findYourBilingualCareer: string;
//     newestJobs: string;
//     search: string;
//     weAreGladToBeBy: string;
//     searchJobByKeywords: string;
//     searchBilingualJobsByLanguage: string;
//     viewMore: string;
//     searchBilingualJobsByCountry: string;
//   };
//   jobOpenings: {
//     workLocation: string;
//     selectWorkSetup: string;
//     searchKeyword: string;
//     search: string;
//     advancedSearch: string;
//     examplePlaceholder: string;
//     jobTitle: string;
//     industry: string;
//     industryExample: string;
//     employmentType: string;
//     permanentFullTime: string;
//     partTime: string;
//     freeLance: string;
//     projectBased: string;
//     internship: string;
//     workSetup: string;
//     onSite: string;
//     workFromHome: string;
//     hybrid: string;
//     country: string;
//     language: string;
//     workSchedule: string;
//     dayShift: string;
//     nightShift: string;
//     expectedSalary: string;
//     clearAllFilters: string;
//     applyFilters: string;
//     browseJobs: string;
//     noSelectedJobs: string;
//     view: string;
//     apply: string;
//   };
//   hiringCompanies: {
//     workLocation: string;
//     selectWorkLocation: string;
//     industry: string;
//     industryExample: string;
//     companyName: string;
//     companyNameExample: string;
//     search: string;
//     exploreCompanies: string;
//     view: string;
//     noSelectedCompany: string;
//     about: string;
//     jobs: string;
//     reviews: string;
//     next: string;
//   };
//   excitingNews: {
//     stayUpdated: string;
//     getInsights: string;
//     allAnnouncements: string;
//     stayInformed: string;
//   };
//   footer: {
//     aboutUs: string;
//     forApplicant: string;
//     browseJobs: string;
//     applicantRegistration: string;
//     excitingNews: string;
//     applicantFAQs: string;
//     forEmployer: string;
//     advertiseWithUs: string;
//     employerRegistration: string;
//     postJobAd: string;
//     employerFAQs: string;
//     aboutBilingualJob: string;
//     contactUs: string;
//     getToKnowUs: string;
//     employer: string;
//     applicant: string;
//     billing: string;
//     termsConditions: string;
//     privacyPolicy: string;
//     helpCenter: string;
//     cookiesPolicy: string;
//   };
//   getQuote: {
//     title: string;
//     companyName: string;
//     industry: string;
//     countryCity: string;
//     contactPersonName: string;
//     selectWorkLocation: string;
//     contactPersonNamePlaceholder: string;
//     emailAddress: string;
//     emailAddressPlaceholder: string;
//     whichFeature: string;
//     selectMany: string;
//     jobAds: string;
//     talentScout: string;
//     digitalBanners: string;
//     videoCommercial: string;
//     whenDoYouNeed: string;
//     selectDate: string;
//     selectFeatureDuration: string;
//     budgetRange: string;
//     selectCurrency: string;
//     budgetFrom: string;
//     budgetTo: string;
//     standardOrCustomize: string;
//     showStandardPlans: string;
//     wantCustomizePlan: string;
//     additionalRequests: string;
//     responseTime: string;
//     sendRequest: string;
//   };
//   applicantGuide: {
//     mainTitle: string;
//     mainDescription: string;
//     chooseJobs: string;
//     stepsTitle: string;
//     step1: string;
//     step2: string;
//     step3: string;
//     step4: string;
//     step5: string;
//     findJobs: string;
//     createResume: string;
//     makeEasy: string;
//     winningResume: string;
//     autoRecommend: string;
//     globalFirms: string;
//     dreamCompanies: string;
//     matchJobs: string;
//     saveJobs: string;
//     scoutingTitle: string;
//     scoutingSubtitle: string;
//     scoutingIntro: string;
//     scouting1: string;
//     scouting2: string;
//     scouting3: string;
//     scouting4: string;
//     scoutingCta: string;
//     registerNow: string;
//   };
//   advertise: {
//     mainTitle: string;
//     mainDescription: string;
//     fastestPath: string;
//     personalizedAds: string;
//     getQuote: string;
//     easiestWay: string;
//     largestPool: string;
//     streamlineHiring: string;
//     hireDomain: string;
//     costEfficient: string;
//     unmatchedBenefits: string;
//     premiumPerks: string;
//     vipMember: string;
//     jobAdsTitle: string;
//     jobAdsDesc: string;
//     talentScoutingTitle: string;
//     talentScoutingDesc: string;
//     digitalBannersTitle: string;
//     digitalBannersDesc: string;
//     videoCommercialTitle: string;
//     videoCommercialDesc: string;
//     instantMessagingTitle: string;
//     instantMessagingDesc: string;
//   };
// }

export interface TranslationSchema {
  [section: string]: 
    | string 
    | {
      [key: string]: string | undefined;
    }
}
