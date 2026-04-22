"use client";

import { useState } from "react";
import axios from "axios";
import FileUpload from "@/components/FileUpload";
import AnalysisResults from "@/components/AnalysisResults";
import { AnalysisResult } from "@/types/analysis";

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handleAnalyze = async (file: File) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setUploadedFile(file);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post<AnalysisResult>("/api/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
    } catch (err: unknown) {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.detail
          ? err.response.data.detail
          : "분석 중 오류가 발생했습니다. 다시 시도해 주세요.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    if (!uploadedFile) return;
    setDownloadLoading(true);

    const formData = new FormData();
    formData.append("file", uploadedFile);

    try {
      const res = await axios.post("/api/report", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        responseType: "blob",
      });
      const url = URL.createObjectURL(new Blob([res.data], { type: "text/html" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `report_${uploadedFile.name.replace(/\.[^.]+$/, "")}.html`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("리포트 생성 중 오류가 발생했습니다.");
    } finally {
      setDownloadLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">데이터 분석 자동화</h1>
            <p className="text-xs text-gray-400">CSV · Excel · JSON</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {!result ? (
          <div className="flex flex-col items-center">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-3">
                파일 업로드 한 번으로<br />
                <span className="text-blue-600">완전한 데이터 분석</span>
              </h2>
              <p className="text-gray-500 max-w-md mx-auto">
                CSV, Excel, JSON 파일을 업로드하면 통계 분석·시각화·리포트를 자동으로 생성해 드립니다.
              </p>
            </div>

            <FileUpload onAnalyze={handleAnalyze} loading={loading} />

            {error && (
              <div className="mt-6 w-full max-w-2xl bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Feature cards */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
              {[
                {
                  icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z",
                  title: "자동 통계 분석",
                  desc: "평균, 중앙값, 표준편차, 왜도, 첨도 등 핵심 통계량을 자동 계산",
                },
                {
                  icon: "M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z",
                  title: "인터랙티브 시각화",
                  desc: "분포, 상관관계 히트맵, 박스플롯, 범주형 분포 차트 자동 생성",
                },
                {
                  icon: "M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0119 9.414V19a2 2 0 01-2 2z",
                  title: "HTML 리포트 다운로드",
                  desc: "차트와 통계가 포함된 완전한 분석 리포트를 HTML로 내보내기",
                },
              ].map((f) => (
                <div key={f.title} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-4">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={f.icon} />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1">{f.title}</h3>
                  <p className="text-gray-500 text-sm">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <button
              onClick={() => { setResult(null); setError(null); }}
              className="mb-6 flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              새 파일 분석
            </button>
            <AnalysisResults
              result={result}
              onDownloadReport={handleDownloadReport}
              downloadLoading={downloadLoading}
            />
          </div>
        )}
      </main>
    </div>
  );
}
