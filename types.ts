export interface Source {
  title: string;
  uri: string;
}

export interface NewsData {
  summary: string;
  sources: Source[];
  timestamp: string;
}

export enum FetchState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

// Grounding types based on Google GenAI SDK structure
export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}

export interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
  groundingSupports?: any[]; // We only strictly need chunks for links
  webSearchQueries?: string[];
}
