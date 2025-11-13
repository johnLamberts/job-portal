export interface IPaginatedQueryParams {
  pageNumber?: number;
  pageSize: number;
  sortBy?: string;
  sortOrder: "desc" | "asc";
  searchTerm?: string;
}
