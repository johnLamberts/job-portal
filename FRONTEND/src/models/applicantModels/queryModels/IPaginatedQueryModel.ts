export interface IPaginatedQueryParams {
  searchTerm?: string;
  pageNumber: number;
  pageSize: number;
  sortBy?: string;
  sortOrder: "desc" | "asc";
  filterCondition?: string;
}
