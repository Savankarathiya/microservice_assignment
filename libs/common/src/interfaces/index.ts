export interface IPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IProductSummary {
  id: string;
  name: string;
  sku: string;
  price: number;
}
