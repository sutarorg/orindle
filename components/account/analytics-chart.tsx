'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { BarChart3, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DailyPoint } from '@/lib/analytics-series';

function buildPath(
  values: number[],
  maxVal: number,
  width: number,
  height: number,
  padL: number,
  padR: number,
  padT: number,
  padB: number
): string {
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const stepX = values.length > 1 ? innerW / (values.length - 1) : 0;
  return values
    .map((v, i) => {
      const x = padL + i * stepX;
      const y = padT + innerH - (maxVal > 0 ? (v / maxVal) * innerH : 0);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function yTicks(maxVal: number): number[] {
  const top = Math.max(maxVal, 1);
  if (top <= 4) return Array.from({ length: top + 1 }, (_, i) => i);
  const step = Math.ceil(top / 4);
  return [0, step, step * 2, step * 3, top];
}

export function AnalyticsChart({ series }: { series: DailyPoint[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(640);
  const [activeIdx, setActiveIdx] = useState<number>(() => {
    const lastNonZero = [...series].reverse().findIndex((p) => p.views > 0 || p.enquiries > 0);
    if (lastNonZero >= 0) return series.length - 1 - lastNonZero;
    return Math.max(0, series.length - 1);
  });
  const chartId = useId();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const measured = Math.floor(el.clientWidth);
      if (measured >= 240) setChartWidth(measured);
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const totalViews = series.reduce((acc, p) => acc + p.views, 0);
  const totalEnquiries = series.reduce((acc, p) => acc + p.enquiries, 0);
  const hasActivity = totalViews > 0 || totalEnquiries > 0;

  const isCompact = chartWidth < 480;
  const width = chartWidth;
  const height = isCompact ? 196 : 240;
  const padL = isCompact ? 28 : 38;
  const padR = isCompact ? 10 : 16;
  const padT = 16;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const stepX = series.length > 1 ? innerW / (series.length - 1) : 0;

  const maxVal = Math.max(1, ...series.map((p) => Math.max(p.views, p.enquiries)));
  const ticks = yTicks(maxVal);
  const viewsPath = buildPath(series.map((p) => p.views), maxVal, width, height, padL, padR, padT, padB);
  const enquiriesPath = buildPath(series.map((p) => p.enquiries), maxVal, width, height, padL, padR, padT, padB);
  const activePoint = series[activeIdx] ?? series[series.length - 1];

  const labelCount = isCompact ? 3 : 5;
  const labelIndices = series.length <= labelCount
    ? series.map((_, i) => i)
    : Array.from({ length: labelCount }, (_, k) => Math.round((series.length - 1) * (k / (labelCount - 1))));

  return (
    <section className="acct-card" aria-labelledby={`${chartId}-heading`}>
      <div className="acct-card-header">
        <div>
          <h2 id={`${chartId}-heading`} className="acct-card-title">Daily views and enquiries</h2>
          <p className="acct-card-desc">Real daily counts recorded across your listings over the last 30 days.</p>
        </div>
      </div>

      {!hasActivity ? (
        <div className="acct-alert acct-alert-info" role="status">
          <BarChart3 size={17} aria-hidden="true" />
          <span>
            <strong>No activity recorded in the last 30 days yet.</strong> Once visitors view your live listings or buyers send enquiries, daily counts will appear here automatically.
          </span>
        </div>
      ) : (
        <>
          <div className="analytics-chart-legend" aria-label="Chart legend">
            <span className="analytics-legend-item">
              <span className="analytics-legend-swatch" aria-hidden="true" />
              Daily views ({totalViews})
            </span>
            <span className="analytics-legend-item">
              <span className="analytics-legend-swatch analytics-legend-swatch-dashed" aria-hidden="true" />
              Daily enquiries ({totalEnquiries})
            </span>
          </div>

          <div
            ref={containerRef}
            className="analytics-svg-wrap"
            role="group"
            aria-label="30-day daily views and enquiries chart. Use the previous and next day buttons or arrow keys to inspect each day."
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(series.length - 1, i + 1));
              }
            }}
          >
            <svg
              className="analytics-svg"
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={`30-day chart: ${totalViews} total views and ${totalEnquiries} total enquiries between ${series[0]?.label} and ${series[series.length - 1]?.label}.`}
            >
              {/* Horizontal grid lines and integer Y-axis labels */}
              {ticks.map((tick) => {
                const y = padT + innerH - (tick / maxVal) * innerH;
                return (
                  <g key={tick}>
                    <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e3e9e5" strokeWidth={1} />
                    <text x={padL - 6} y={y + 4} textAnchor="end" fontSize={isCompact ? 10.5 : 11.5} fill="#5e6b63">
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Active day highlight line */}
              {activePoint && (
                <line
                  x1={padL + activeIdx * stepX}
                  y1={padT}
                  x2={padL + activeIdx * stepX}
                  y2={padT + innerH}
                  stroke="#9fb3a6"
                  strokeDasharray="3 3"
                  strokeWidth={1.25}
                />
              )}

              {/* Daily views: solid Forest line + circular markers */}
              <path d={viewsPath} fill="none" stroke="#084735" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />

              {/* Daily enquiries: dashed Blue-teal line + diamond markers (distinct from color alone) */}
              <path d={enquiriesPath} fill="none" stroke="#1d5b8c" strokeWidth={2} strokeDasharray="5 4" strokeLinejoin="round" strokeLinecap="round" />

              {/* Data point markers & pointer hit areas (no prohibited ARIA on decorative SVG rects) */}
              {series.map((point, i) => {
                const x = padL + i * stepX;
                const yViews = padT + innerH - (point.views / maxVal) * innerH;
                const yEnq = padT + innerH - (point.enquiries / maxVal) * innerH;
                const isSelected = i === activeIdx;
                return (
                  <g key={point.date}>
                    {point.views > 0 && (
                      <circle
                        cx={x}
                        cy={yViews}
                        r={isSelected ? 4.5 : 2.8}
                        fill="#084735"
                        stroke="#ffffff"
                        strokeWidth={1.2}
                      />
                    )}
                    {point.enquiries > 0 && (
                      <rect
                        x={x - (isSelected ? 3.8 : 2.6)}
                        y={yEnq - (isSelected ? 3.8 : 2.6)}
                        width={isSelected ? 7.6 : 5.2}
                        height={isSelected ? 7.6 : 5.2}
                        fill="#1d5b8c"
                        stroke="#ffffff"
                        strokeWidth={1}
                        transform={`rotate(45 ${x} ${yEnq})`}
                      />
                    )}
                    <rect
                      x={x - stepX / 2}
                      y={padT}
                      width={Math.max(stepX, 12)}
                      height={innerH}
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setActiveIdx(i)}
                      onClick={() => setActiveIdx(i)}
                    />
                  </g>
                );
              })}

              {/* X-axis date labels */}
              {labelIndices.map((idx) => {
                const pt = series[idx];
                if (!pt) return null;
                const x = padL + idx * stepX;
                const anchor = idx === 0 ? 'start' : idx === series.length - 1 ? 'end' : 'middle';
                return (
                  <text key={pt.date} x={x} y={height - 8} textAnchor={anchor} fontSize={isCompact ? 10.5 : 11.5} fill="#5e6b63">
                    {pt.label}
                  </text>
                );
              })}
            </svg>
          </div>

          {activePoint && (
            <div className="analytics-tooltip-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }} aria-live="polite">
                <button
                  type="button"
                  className="acct-icon-btn"
                  style={{ width: 36, height: 36 }}
                  aria-label="Previous day"
                  disabled={activeIdx <= 0}
                  onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <div style={{ minWidth: 0 }}>
                  <strong>{activePoint.label} ({activePoint.date})</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--text-600)' }}>
                    {activePoint.views} {activePoint.views === 1 ? 'view' : 'views'} · {activePoint.enquiries}{' '}
                    {activePoint.enquiries === 1 ? 'enquiry' : 'enquiries'}
                  </div>
                </div>
                <button
                  type="button"
                  className="acct-icon-btn"
                  style={{ width: 36, height: 36 }}
                  aria-label="Next day"
                  disabled={activeIdx >= series.length - 1}
                  onClick={() => setActiveIdx((i) => Math.min(series.length - 1, i + 1))}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Accessible text/table equivalent for every day in the 30-day window */}
      <details className="analytics-data-details">
        <summary>Daily data table — accessible text equivalent (last 30 days)</summary>
        <div
          className="analytics-data-table-wrap scroll-region"
          tabIndex={0}
          role="region"
          aria-label="Daily views and enquiries data table, 30 days"
        >
          <table className="compare-table responsive-table" style={{ fontSize: 13 }}>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Views</th>
                <th scope="col">Enquiries</th>
              </tr>
            </thead>
            <tbody>
              {series.map((point) => (
                <tr key={point.date}>
                  <th scope="row" style={{ fontWeight: 650 }}>{point.label} ({point.date})</th>
                  <td data-label="Views">{point.views}</td>
                  <td data-label="Enquiries">{point.enquiries}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
