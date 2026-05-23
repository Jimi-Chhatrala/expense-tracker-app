export interface PaginationMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export function paginate<T>(items: T[], page = 1, limit = 10): { records: T[]; pagination: PaginationMeta } {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit));
  const totalRecords = items.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / safeLimit));
  const start = (safePage - 1) * safeLimit;

  return {
    records: items.slice(start, start + safeLimit),
    pagination: { page: safePage, limit: safeLimit, totalRecords, totalPages }
  };
}
