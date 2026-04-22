"use client";

import { NumericStats } from "@/types/analysis";

interface NumericStatsTableProps {
  stats: Record<string, NumericStats>;
}

const STAT_KEYS: Array<{ key: keyof NumericStats; label: string }> = [
  { key: "count", label: "개수" },
  { key: "mean", label: "평균" },
  { key: "std", label: "표준편차" },
  { key: "min", label: "최솟값" },
  { key: "25%", label: "25%" },
  { key: "50%", label: "중앙값" },
  { key: "75%", label: "75%" },
  { key: "max", label: "최댓값" },
  { key: "skewness", label: "왜도" },
  { key: "kurtosis", label: "첨도" },
];

function fmt(v: number | undefined): string {
  if (v === undefined || v === null) return "-";
  if (Number.isInteger(v)) return v.toLocaleString();
  return Number(v).toFixed(4);
}

export default function NumericStatsTable({ stats }: NumericStatsTableProps) {
  const columns = Object.keys(stats);
  if (columns.length === 0) return null;

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-3">수치형 컬럼 통계</h3>
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">통계량</th>
              {columns.map((col) => (
                <th key={col} className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {STAT_KEYS.map(({ key, label }) => (
              <tr key={key} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-600 whitespace-nowrap">{label}</td>
                {columns.map((col) => (
                  <td key={col} className="px-4 py-3 text-right text-gray-700 font-mono whitespace-nowrap">
                    {fmt(stats[col][key] as number)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
