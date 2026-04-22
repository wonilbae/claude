"use client";

interface DataPreviewProps {
  columns: string[];
  rows: Record<string, string>[];
}

export default function DataPreview({ columns, rows }: DataPreviewProps) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-3">데이터 미리보기 (상위 10행)</h3>
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                {columns.map((col) => (
                  <td key={col} className="px-4 py-3 text-gray-700 whitespace-nowrap max-w-xs truncate">
                    {row[col] ?? ""}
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
