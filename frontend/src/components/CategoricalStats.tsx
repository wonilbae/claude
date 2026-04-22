"use client";

import { CategoricalStats as CatStats } from "@/types/analysis";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const COLORS = ["#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#0ea5e9", "#f43f5e", "#14b8a6", "#84cc16"];

interface CategoricalStatsProps {
  stats: Record<string, CatStats>;
}

export default function CategoricalStats({ stats }: CategoricalStatsProps) {
  const cols = Object.keys(stats);
  if (cols.length === 0) return null;

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-3">범주형 컬럼 분포</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cols.slice(0, 6).map((col) => {
          const s = stats[col];
          const chartData = Object.entries(s.top_values)
            .slice(0, 10)
            .map(([name, value]) => ({ name: String(name).slice(0, 20), value }));

          return (
            <div key={col} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-gray-700">{col}</span>
                <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                  고유값 {s.unique_count}개
                </span>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24 }}>
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          );
        })}
      </div>
    </div>
  );
}
