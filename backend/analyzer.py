import io
import base64
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.font_manager as fm
import seaborn as sns
from scipy import stats


def load_dataframe(file_bytes: bytes, filename: str) -> pd.DataFrame:
    ext = filename.rsplit(".", 1)[-1].lower()
    buf = io.BytesIO(file_bytes)
    if ext == "csv":
        try:
            return pd.read_csv(buf, encoding="utf-8")
        except UnicodeDecodeError:
            buf.seek(0)
            return pd.read_csv(buf, encoding="cp949")
    elif ext in ("xls", "xlsx"):
        return pd.read_excel(buf)
    elif ext == "json":
        return pd.read_json(buf)
    raise ValueError(f"Unsupported file type: {ext}")


def get_basic_info(df: pd.DataFrame) -> dict:
    rows, cols = df.shape
    dtypes = {col: str(dtype) for col, dtype in df.dtypes.items()}
    missing = df.isnull().sum().to_dict()
    missing_pct = (df.isnull().mean() * 100).round(2).to_dict()
    duplicates = int(df.duplicated().sum())
    return {
        "rows": rows,
        "cols": cols,
        "column_types": dtypes,
        "missing_count": missing,
        "missing_pct": missing_pct,
        "duplicate_rows": duplicates,
    }


def get_numeric_stats(df: pd.DataFrame) -> dict:
    num_df = df.select_dtypes(include="number")
    if num_df.empty:
        return {}
    desc = num_df.describe().round(4)
    skew = num_df.skew().round(4).to_dict()
    kurt = num_df.kurtosis().round(4).to_dict()
    result = desc.to_dict()
    for col in result:
        result[col]["skewness"] = skew.get(col, None)
        result[col]["kurtosis"] = kurt.get(col, None)
    return result


def get_categorical_stats(df: pd.DataFrame) -> dict:
    cat_df = df.select_dtypes(include=["object", "category"])
    result = {}
    for col in cat_df.columns:
        vc = cat_df[col].value_counts()
        result[col] = {
            "unique_count": int(cat_df[col].nunique()),
            "top_values": vc.head(10).to_dict(),
            "missing": int(cat_df[col].isnull().sum()),
        }
    return result


def get_correlation(df: pd.DataFrame) -> dict:
    num_df = df.select_dtypes(include="number")
    if num_df.shape[1] < 2:
        return {}
    corr = num_df.corr().round(4)
    return corr.to_dict()


def _fig_to_b64(fig) -> str:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", dpi=100)
    buf.seek(0)
    encoded = base64.b64encode(buf.read()).decode()
    plt.close(fig)
    return encoded


def make_charts(df: pd.DataFrame) -> dict:
    charts = {}
    sns.set_theme(style="whitegrid")
    num_cols = df.select_dtypes(include="number").columns.tolist()
    cat_cols = df.select_dtypes(include=["object", "category"]).columns.tolist()

    # Distribution histograms for numeric columns (max 6)
    if num_cols:
        show_cols = num_cols[:6]
        n = len(show_cols)
        ncols = min(n, 3)
        nrows = (n + ncols - 1) // ncols
        fig, axes = plt.subplots(nrows, ncols, figsize=(5 * ncols, 4 * nrows))
        if n == 1:
            axes = [axes]
        else:
            axes = np.array(axes).flatten()
        for i, col in enumerate(show_cols):
            data = df[col].dropna()
            axes[i].hist(data, bins=30, edgecolor="white", color="#4f86c6", alpha=0.85)
            axes[i].set_title(col, fontsize=11)
            axes[i].set_xlabel("")
            axes[i].set_ylabel("Count")
            # KDE line
            if len(data) > 1:
                ax2 = axes[i].twinx()
                data.plot.kde(ax=ax2, color="#e05c5c", linewidth=2)
                ax2.set_ylabel("")
                ax2.set_yticks([])
        for j in range(i + 1, len(axes)):
            axes[j].set_visible(False)
        fig.suptitle("Numeric Column Distributions", fontsize=14, y=1.01)
        fig.tight_layout()
        charts["distributions"] = _fig_to_b64(fig)

    # Correlation heatmap
    if len(num_cols) >= 2:
        corr = df[num_cols].corr()
        fig, ax = plt.subplots(figsize=(max(6, len(num_cols)), max(5, len(num_cols) - 1)))
        sns.heatmap(
            corr,
            annot=True,
            fmt=".2f",
            cmap="coolwarm",
            center=0,
            square=True,
            ax=ax,
            annot_kws={"size": 9},
        )
        ax.set_title("Correlation Heatmap", fontsize=14)
        fig.tight_layout()
        charts["correlation"] = _fig_to_b64(fig)

    # Box plots for numeric columns
    if num_cols:
        show_cols = num_cols[:8]
        fig, ax = plt.subplots(figsize=(max(8, len(show_cols) * 1.5), 5))
        plot_data = [df[c].dropna().values for c in show_cols]
        bp = ax.boxplot(plot_data, patch_artist=True, labels=show_cols)
        colors = plt.cm.Set2.colors
        for patch, color in zip(bp["boxes"], colors * 10):
            patch.set_facecolor(color)
        ax.set_title("Box Plots (Numeric Columns)", fontsize=14)
        ax.set_xticklabels(show_cols, rotation=30, ha="right")
        fig.tight_layout()
        charts["boxplots"] = _fig_to_b64(fig)

    # Bar charts for categorical columns (top 5 unique values, max 3 cols)
    if cat_cols:
        show_cat = [c for c in cat_cols if df[c].nunique() <= 30][:3]
        if show_cat:
            n = len(show_cat)
            fig, axes = plt.subplots(1, n, figsize=(5 * n, 4))
            if n == 1:
                axes = [axes]
            for ax, col in zip(axes, show_cat):
                vc = df[col].value_counts().head(10)
                ax.barh(vc.index.astype(str), vc.values, color="#6dbf85")
                ax.set_title(col, fontsize=11)
                ax.set_xlabel("Count")
                ax.invert_yaxis()
            fig.suptitle("Categorical Column Distributions", fontsize=14)
            fig.tight_layout()
            charts["categorical"] = _fig_to_b64(fig)

    # Missing values chart
    missing = df.isnull().sum()
    missing = missing[missing > 0].sort_values(ascending=False)
    if not missing.empty:
        fig, ax = plt.subplots(figsize=(8, max(3, len(missing) * 0.5)))
        bars = ax.barh(missing.index, missing.values, color="#f0a500")
        ax.set_title("Missing Values per Column", fontsize=14)
        ax.set_xlabel("Missing Count")
        ax.invert_yaxis()
        for bar, val in zip(bars, missing.values):
            ax.text(bar.get_width() + 0.1, bar.get_y() + bar.get_height() / 2,
                    str(val), va="center", fontsize=9)
        fig.tight_layout()
        charts["missing"] = _fig_to_b64(fig)

    return charts


def run_full_analysis(file_bytes: bytes, filename: str) -> dict:
    df = load_dataframe(file_bytes, filename)
    preview = df.head(10).fillna("").astype(str).to_dict(orient="records")
    columns = df.columns.tolist()
    return {
        "filename": filename,
        "preview": preview,
        "columns": columns,
        "basic_info": get_basic_info(df),
        "numeric_stats": get_numeric_stats(df),
        "categorical_stats": get_categorical_stats(df),
        "correlation": get_correlation(df),
        "charts": make_charts(df),
    }
