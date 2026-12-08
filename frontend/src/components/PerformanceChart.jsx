
import { useEffect, useRef, useState } from "react";

// A small hand-made SVG line chart.
const HEIGHT = 240;
const PAD = { top: 28, right: 24, bottom: 34, left: 40 };

export default function PerformanceChart({ points }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(640);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width))
    );

    observer.observe(wrapRef.current);

    return () => observer.disconnect();
  }, []);

  // Extract only the points for drawing the chart.
  const values = points.map((item) => item.points);

  const max = Math.max(10, Math.ceil(Math.max(...values) / 10) * 10);

  const plotWidth = width - PAD.left - PAD.right;

  const x = (i) =>
    points.length === 1
      ? PAD.left + plotWidth / 2
      : PAD.left + (i * plotWidth) / (points.length - 1);

  const y = (value) =>
    PAD.top +
    (1 - value / max) * (HEIGHT - PAD.top - PAD.bottom);

  const line = values
    .map((value, i) =>
      `${i === 0 ? "M" : "L"}${x(i)},${y(value)}`
    )
    .join(" ");

  const area =
    `${line} L${x(values.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  const average =
    values.reduce((sum, value) => sum + value, 0) / values.length;

  const labelStep = width < 480 ? 2 : 1;

  return (
    <section className="panel-card">
      <div className="card-head">
        <p className="eyebrow">Performance trend</p>
        <span className="card-note">
          Last {points.length} gameweeks · avg {average.toFixed(1)} pts
        </span>
      </div>

      <div ref={wrapRef} className="chart-wrap">
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`FPL points per gameweek: ${values.join(", ")}`}
        >
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopOpacity="0.3" />
              <stop offset="100%" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, max / 2, max].map((tick) => (
            <g key={tick}>
              <line
                className="chart-grid"
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
              />
              <text
                className="chart-label"
                x={PAD.left - 10}
                y={y(tick) + 4}
                textAnchor="end"
              >
                {tick}
              </text>
            </g>
          ))}

          <line
            className="chart-avg"
            x1={PAD.left}
            x2={width - PAD.right}
            y1={y(average)}
            y2={y(average)}
          />

          <path d={area} fill="url(#trend-fill)" />
          <path className="chart-line" d={line} pathLength="1" />

          {points.map((item, i) => (
            <g className="chart-point" key={item.gameweek}>
              <circle cx={x(i)} cy={y(item.points)} r="4.5" />

              <text
                className="chart-value"
                x={x(i)}
                y={y(item.points) - 12}
                textAnchor="middle"
              >
                {item.points}
              </text>

              {(i % labelStep === 0 || points.length === 1) && (
                <text
                  className="chart-label"
                  x={x(i)}
                  y={HEIGHT - 10}
                  textAnchor="middle"
                >
                  GW{item.gameweek}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
