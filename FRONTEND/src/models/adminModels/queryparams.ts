import { IMyIncomeAdvanceSearch } from "@/admin/pages/MyIncome/components/MyIncomeAdvanceSearch";
import { IApplicantAdvanceSearch } from "./IApplicant";
import { ClientAdvanceSearch } from "./IClientAdvanceSearch";
import { IInvoiceQueryParams } from "./IInvoice";
import { ISearchReportedReviews } from "./IReportedReviews";
import { IPremiumMemebersQueryParams } from "./IMembership";
import { IBlog } from "./IBlog";

export interface QueryParams {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: string;
  searchTerm: string;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  advanceSearch?: ClientAdvanceSearch;
  applicantAdvanceSearch?: IApplicantAdvanceSearch;
  reportedReviewsSearch?: ISearchReportedReviews;
  invoiceSearch?: IInvoiceQueryParams;
  myIncomeAdvanceSearch?: IMyIncomeAdvanceSearch;
  premiumMembershipSearch?: IPremiumMemebersQueryParams;
  blog?: IBlog;
}
