"use client";

import { AnalysisResult } from "@/types/analysis";
import StatCard from "./StatCard";
import DataPreview from "./DataPreview";
import NumericStatsTable from "./NumericStatsTable";
import CategoricalStats from "./CategoricalStats";
import ChartImage from "./ChartImage";
import MissingValueSummary from "./MissingValueSummary";

interface AnalysisResultsProps {
  result: AnalysisResult;
  onDownloadReport: () => void;
  downloadLoading: boolean;
}

type TabKey = "overview" | "stats" | "charts" | "preview";

import { useState } from "react";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "overview", label: "개요" },
  { key: "stats", label: "통계" },
  { key: "charts", label: "차트" },
  { key: "preview", label: "미리보기" },
];

export default function AnalysisResults({
  result,
  onDownloadReport,
  downloadLoading,
}: AnalysisResultsProps) {
  const [tab, setTab] = useState<TabKey>("overview");
  const { basic_info: info, charts } = result;

  const totalMissing = Object.values(info.missing_count).reduce((a, b) => a + b, 0);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{result.filename}</h2>
          <p className="text-sm text-gray-500 mt-0.5">분석이 완료되었습니다</p>
        </div>
        <button
          onClick={onDownloadReport}
          disabled={downloadLoading}
          className={`
            flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all
            ${downloadLoading
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg"
            }
          `}
        >
          {downloadLoading ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              생성 중...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0119 9.414V19a2 2 0 01-2 2z" />
              </svg>
              HTML 리포트 다운로드
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`
                px-5 py-2.5 text-sm font-medium rounded-t-lg transition-colors border-b-2
                ${tab === t.key
                  ? "border-blue-600 text-blue-600 bg-blue-50"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }
              `}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="전체 행" value={info.rows} color="blue" />
            <StatCard label="전체 열" value={info.cols} color="green" />
            <StatCard label="결측값" value={totalMissing} color={totalMissing > 0 ? "orange" : "green"} />
            <StatCard label="중복 행" value={info.duplicate_rows} color={info.duplicate_rows > 0 ? "red" : "green"} />
          </div>
          <MissingValueSummary info={info} columns={result.columns} />
        </div>
      )}

      {/* Stats Tab */}
      {tab === "stats" && (
        <div className="space-y-8">
          <NumericStatsTable stats={result.numeric_stats} />
          <CategoricalStats stats={result.categorical_stats} />
        </div>
      )}

      {/* Charts Tab */}
      {tab === "charts" && (
        <div className="space-y-4">
          <ChartImage title="수치형 컬럼 분포" base64={charts.distributions} />
          <ChartImage title="상관관계 히트맵" base64={charts.correlation} />
          <ChartImage title="박스플롯" base64={charts.boxplots} />
          <ChartImage title="범주형 컬럼 분포" base64={charts.categorical} />
          <ChartImage title="결측값 현황" base64={charts.missing} />
          {!charts.distributions && !charts.correlation && (
            <div className="text-center text-gray-400 py-12">차트를 생성할 수 있는 데이터가 없습니다.</div>
          )}
        </div>
      )}

      {/* Preview Tab */}
      {tab === "preview" && (
        <DataPreview columns={result.columns} rows={result.preview} />
      )}
    </div>
  );
}
