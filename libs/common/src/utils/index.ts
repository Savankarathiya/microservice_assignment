import { IPaginationMeta } from '../interfaces';

export function buildPaginationMeta(total: number, page: number, limit: number): IPaginationMeta {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export function buildSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}
