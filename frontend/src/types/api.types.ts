
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number; // current page index (0-based)
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ApiError {
  message: string;
  status: string;
  subErrors: string[] | null;
}

// Every response from the backend is wrapped in this envelope.
// Successful calls populate `data`; failed calls populate `apiError`.
export interface ApiResponse<T> {
  timeStamp: string;
  data: T | null;
  apiError: ApiError | null;
}
