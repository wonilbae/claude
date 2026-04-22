from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from jinja2 import Template
import json

from analyzer import run_full_analysis

app = FastAPI(title="Data Analysis API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_EXTENSIONS = {"csv", "xls", "xlsx", "json"}

REPORT_TEMPLATE = """
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>데이터 분석 리포트 - {{ filename }}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 1000px; margin: 0 auto; padding: 20px; color: #333; }
    h1 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 8px; }
    h2 { color: #1e40af; margin-top: 32px; }
    table { border-collapse: collapse; width: 100%; margin-bottom: 16px; font-size: 13px; }
    th { background: #2563eb; color: white; padding: 8px 12px; text-align: left; }
    td { padding: 7px 12px; border-bottom: 1px solid #e5e7eb; }
    tr:hover td { background: #f1f5f9; }
    .chart-container { margin: 20px 0; text-align: center; }
    .chart-container img { max-width: 100%; border: 1px solid #e5e7eb; border-radius: 8px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 12px; }
    .badge-blue { background: #dbeafe; color: #1e40af; }
    .badge-red { background: #fee2e2; color: #b91c1c; }
    .info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
    .info-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; }
    .info-card .label { font-size: 12px; color: #64748b; }
    .info-card .value { font-size: 24px; font-weight: bold; color: #1e40af; }
  </style>
</head>
<body>
  <h1>데이터 분석 리포트</h1>
  <p><strong>파일명:</strong> {{ filename }}</p>
  <p><strong>생성일:</strong> {{ generated_at }}</p>

  <h2>기본 정보</h2>
  <div class="info-grid">
    <div class="info-card">
      <div class="label">전체 행 수</div>
      <div class="value">{{ basic_info.rows }}</div>
    </div>
    <div class="info-card">
      <div class="label">전체 열 수</div>
      <div class="value">{{ basic_info.cols }}</div>
    </div>
    <div class="info-card">
      <div class="label">중복 행 수</div>
      <div class="value">{{ basic_info.duplicate_rows }}</div>
    </div>
  </div>

  <h2>결측값 현황</h2>
  <table>
    <tr><th>컬럼</th><th>결측 수</th><th>결측 비율(%)</th></tr>
    {% for col in columns %}
    <tr>
      <td>{{ col }}</td>
      <td>{{ basic_info.missing_count[col] }}</td>
      <td>{{ basic_info.missing_pct[col] }}</td>
    </tr>
    {% endfor %}
  </table>

  {% if numeric_stats %}
  <h2>수치형 컬럼 통계</h2>
  <table>
    <tr>
      <th>컬럼</th><th>개수</th><th>평균</th><th>표준편차</th>
      <th>최솟값</th><th>25%</th><th>중앙값</th><th>75%</th><th>최댓값</th>
      <th>왜도</th><th>첨도</th>
    </tr>
    {% for col, s in numeric_stats.items() %}
    <tr>
      <td><strong>{{ col }}</strong></td>
      <td>{{ s.get("count", "") }}</td>
      <td>{{ s.get("mean", "") }}</td>
      <td>{{ s.get("std", "") }}</td>
      <td>{{ s.get("min", "") }}</td>
      <td>{{ s.get("25%", "") }}</td>
      <td>{{ s.get("50%", "") }}</td>
      <td>{{ s.get("75%", "") }}</td>
      <td>{{ s.get("max", "") }}</td>
      <td>{{ s.get("skewness", "") }}</td>
      <td>{{ s.get("kurtosis", "") }}</td>
    </tr>
    {% endfor %}
  </table>
  {% endif %}

  {% for chart_key, chart_title in charts_meta %}
  {% if chart_key in charts %}
  <h2>{{ chart_title }}</h2>
  <div class="chart-container">
    <img src="data:image/png;base64,{{ charts[chart_key] }}" alt="{{ chart_title }}">
  </div>
  {% endif %}
  {% endfor %}
</body>
</html>
"""


@app.get("/")
def root():
    return {"status": "ok", "message": "Data Analysis API is running"}


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"지원하지 않는 파일 형식입니다. 지원: {', '.join(ALLOWED_EXTENSIONS)}")

    contents = await file.read()
    if len(contents) > 50 * 1024 * 1024:
        raise HTTPException(400, "파일 크기가 50MB를 초과합니다.")

    try:
        result = run_full_analysis(contents, file.filename)
        return result
    except Exception as e:
        raise HTTPException(500, f"분석 중 오류 발생: {str(e)}")


@app.post("/report")
async def generate_report(file: UploadFile = File(...)):
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, "지원하지 않는 파일 형식입니다.")

    contents = await file.read()
    try:
        result = run_full_analysis(contents, file.filename)
    except Exception as e:
        raise HTTPException(500, f"분석 중 오류 발생: {str(e)}")

    from datetime import datetime
    charts_meta = [
        ("distributions", "수치형 컬럼 분포"),
        ("correlation", "상관관계 히트맵"),
        ("boxplots", "박스플롯"),
        ("categorical", "범주형 컬럼 분포"),
        ("missing", "결측값 현황"),
    ]
    html = Template(REPORT_TEMPLATE).render(
        filename=result["filename"],
        generated_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        basic_info=result["basic_info"],
        numeric_stats=result["numeric_stats"],
        columns=result["columns"],
        charts=result["charts"],
        charts_meta=charts_meta,
    )
    return HTMLResponse(content=html, media_type="text/html")
