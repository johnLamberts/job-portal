export interface IIinfinitePaginatedResponse<T> {
  items: T[];
  previousId?: number;
  nextId?: number;
}
