"use client";

interface ChartImageProps {
  title: string;
  base64?: string;
}

export default function ChartImage({ title, base64 }: ChartImageProps) {
  if (!base64) return null;
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h4 className="font-semibold text-gray-700 mb-3">{title}</h4>
      <img
        src={`data:image/png;base64,${base64}`}
        alt={title}
        className="w-full rounded-lg"
      />
    </div>
  );
}
