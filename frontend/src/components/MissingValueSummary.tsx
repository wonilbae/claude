"use client";

import { BasicInfo } from "@/types/analysis";

interface MissingValueSummaryProps {
  info: BasicInfo;
  columns: string[];
}

export default function MissingValueSummary({ info, columns }: MissingValueSummaryProps) {
  const hasMissing = columns.some((c) => info.missing_count[c] > 0);
  if (!hasMissing) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-green-200 flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-green-700 font-medium">결측값 없음 — 데이터가 완전합니다.</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-3">결측값 현황</h3>
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">컬럼</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">타입</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">결측 수</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">결측 비율</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">시각화</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {columns.map((col) => {
              const count = info.missing_count[col] ?? 0;
              const pct = info.missing_pct[col] ?? 0;
              const isHigh = pct > 20;
              return (
                <tr key={col} className={`hover:bg-gray-50 ${count > 0 ? "" : "opacity-50"}`}>
                  <td className="px-4 py-3 font-medium text-gray-700">{col}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-0.5">
                      {info.column_types[col]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{count.toLocaleString()}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${isHigh ? "text-red-600" : "text-gray-700"}`}>
                    {pct.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3 w-36">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isHigh ? "bg-red-400" : "bg-amber-400"}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
