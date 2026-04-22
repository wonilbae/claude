export interface BasicInfo {
  rows: number;
  cols: number;
  column_types: Record<string, string>;
  missing_count: Record<string, number>;
  missing_pct: Record<string, number>;
  duplicate_rows: number;
}

export interface NumericStats {
  count: number;
  mean: number;
  std: number;
  min: number;
  "25%": number;
  "50%": number;
  "75%": number;
  max: number;
  skewness: number;
  kurtosis: number;
}

export interface CategoricalStats {
  unique_count: number;
  top_values: Record<string, number>;
  missing: number;
}

export interface AnalysisResult {
  filename: string;
  columns: string[];
  preview: Record<string, string>[];
  basic_info: BasicInfo;
  numeric_stats: Record<string, NumericStats>;
  categorical_stats: Record<string, CategoricalStats>;
  correlation: Record<string, Record<string, number>>;
  charts: {
    distributions?: string;
    correlation?: string;
    boxplots?: string;
    categorical?: string;
    missing?: string;
  };
}
