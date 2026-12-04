import React from 'react';

export function PieChart({
  data,
  size = 160,
  strokeWidth = 16,
  showLegend = true,
  legendPosition = 'bottom',
  className = '',
}) {
  const safeData = Array.isArray(data) ? data : [];
  const total = safeData.reduce((sum, item) => sum + (item.value || 0), 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = safeData.map((item, index) => {
    const percentage = total > 0 ? ((item.value || 0) / total) * 100 : 0;
    const offset = circumference - (percentage / 100) * circumference;
    const prevPercentage = safeData
      .slice(0, index)
      .reduce((sum, d) => sum + (total > 0 ? ((d.value || 0) / total) * 100 : 0), 0);
    const rotation = prevPercentage * 3.6 - 90;

    return (
      <g key={index}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={item.color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
          style={{ transformOrigin: `${size / 2}px ${size / 2}px` }}
        />
      </g>
    );
  });

  const largestItem = safeData.reduce((max, item) => (item.value > (max?.value || 0) ? item : max), null);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EDEDED"
            strokeWidth={strokeWidth}
          />
          {segments}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p className="text-3xl font-bold text-brand">{largestItem?.value?.toLocaleString() || '0'}</p>
            <p className="text-xs text-gray-500">{largestItem?.label || '—'}</p>
          </div>
        </div>
      </div>

      {showLegend && safeData.length > 0 && (
        <div className={`mt-4 flex ${legendPosition === 'right' ? 'flex-col items-start' : 'flex-wrap justify-center gap-4'}`}>
          {safeData.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-sm text-gray-700">{item.label}</span>
              <span className="text-sm font-semibold text-gray-900">
                {total > 0 ? `${(((item.value || 0) / total) * 100).toFixed(0)}%` : '0%'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BarChart({
  data,
  height = 200,
  maxValue,
  showGrid = true,
  showLabels = true,
  className = '',
  color = '#F04D23',
}) {
  const safeData = Array.isArray(data) ? data : [];
  const max = maxValue || Math.max(...safeData.map((d) => d.value || 0), 1);

  return (
    <div className={`w-full ${className}`} style={{ height }}>
      <div className="relative h-full w-full">
        {showGrid && (
          <div className="absolute inset-0 flex flex-col justify-between">
            {[0, 25, 50, 75, 100].map((pct) => (
              <div key={pct} className="flex w-full items-center border-t border-gray-200">
                <span className="absolute left-0 text-xs text-gray-400 -translate-y-1/2">
                  {Math.round(max * (1 - pct / 100))}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center h-full pb-8 px-4">
          {safeData.map((item, index) => (
            <div key={index} className="flex flex-col items-center flex-1 min-w-0">
              <div
                className="w-full max-w-[40px] rounded-t transition-all duration-500"
                style={{
                  height: `${((item.value || 0) / max) * 100}%`,
                  backgroundColor: item.color || color,
                  minHeight: (item.value || 0) > 0 ? '4px' : '0',
                }}
              />
              {showLabels && (
                <span className="mt-2 text-xs text-gray-500 text-center whitespace-nowrap truncate w-full">
                  {item.label}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LineChart({
  data,
  height = 200,
  color = '#F04D23',
  showArea = true,
  showPoints = true,
  className = '',
}) {
  const safeData = Array.isArray(data) ? data : [];
  const max = Math.max(...safeData.map((d) => d.value || 0), 1);
  const min = Math.min(...safeData.map((d) => d.value || 0), 0);
  const range = max - min || 1;
  const padding = 10;

  const points = safeData.map((item, index) => {
    const x = safeData.length > 1
      ? padding + (index / (safeData.length - 1)) * (100 - 2 * padding)
      : 50;
    const y = 100 - padding - (((item.value || 0) - min) / range) * (100 - 2 * padding);
    return { x: `${x}%`, y: `${y}%` };
  });

  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPathData = [
    `M ${points[0]?.x || '50%'} 100%`,
    ...points.map((p) => `L ${p.x} ${p.y}`),
    `L ${points[points.length - 1]?.x || '50%'} 100%`,
    'Z',
  ].join(' ');

  return (
    <div className={`relative ${className}`} style={{ height, width: '100%' }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        {showArea && safeData.length > 0 && (
          <path
            d={areaPathData}
            fill={color}
            fillOpacity="0.1"
          />
        )}
        {safeData.length > 0 && (
          <path
            d={pathData}
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {showPoints && safeData.length > 0 && points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3"
            fill={color}
            stroke="white"
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
}

export default { PieChart, BarChart, LineChart };