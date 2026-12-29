export interface PageRequest {
  page: number;
  pageSize: number;
}

export interface Page<T> extends PageRequest {
  items: T[];
  total: number;
}

/** Keeps the page inside the available range, e.g. after deleting items. */
export function clampPage({ page, pageSize }: PageRequest, total: number) {
  return Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
}
