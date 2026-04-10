export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}

export interface DetectionResult {
  id: string;
  filename: string;
  fileType: 'image' | 'video';
  fileUri: string;
  prediction: 'real' | 'fake';
  confidence: number;
  classProbabilities: {
    real: number;
    fake: number;
  };
  timestamp: Date;
  userId: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PredictionResponse {
  prediction: 'real' | 'fake';
  confidence: number;
  class_probabilities: {
    real: number;
    fake: number;
  };
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface HistoryFilter {
  type?: 'image' | 'video' | 'all';
  dateRange?: {
    start: Date;
    end: Date;
  };
  searchQuery?: string;
}
