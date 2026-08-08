import { useMemo, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
);

const GRID = '#232c40';
const AXIS_TEXT = '#8b95a9';
const MONO =
  "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";

// Line chart of daily closing prices. `color` tints the line to match gain/loss.
// Props interface preserved: { data: [{date, close}], color }.
export default function PriceChart({ data, color }) {
  const chartRef = useRef(null);

  const chartData = useMemo(() => {
    return {
      labels: data.map((d) => d.date),
      datasets: [
        {
          label: 'Close',
          data: data.map((d) => d.close),
          borderColor: color,
          borderWidth: 1.6,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: color,
          pointHoverBorderColor: '#0b0f18',
          pointHoverBorderWidth: 2,
          tension: 0.15,
          fill: true,
          backgroundColor: (ctx) => {
            const { chart } = ctx;
            const { ctx: c, chartArea } = chart;
            if (!chartArea) return 'transparent';
            const gradient = c.createLinearGradient(
              0,
              chartArea.top,
              0,
              chartArea.bottom
            );
            gradient.addColorStop(0, hexToRgba(color, 0.28));
            gradient.addColorStop(1, hexToRgba(color, 0));
            return gradient;
          },
        },
      ],
    };
  }, [data, color]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: {
          grid: { color: GRID, drawTicks: false },
          border: { color: GRID },
          ticks: {
            color: AXIS_TEXT,
            font: { family: MONO, size: 10 },
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 8,
          },
        },
        y: {
          position: 'right',
          grid: { color: GRID, drawTicks: false },
          border: { display: false },
          ticks: {
            color: AXIS_TEXT,
            font: { family: MONO, size: 10 },
            padding: 6,
            callback: (v) => `$${v}`,
          },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0b0f18',
          borderColor: GRID,
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          titleColor: AXIS_TEXT,
          titleFont: { family: MONO, size: 10, weight: 'normal' },
          bodyColor: '#e6ebf5',
          bodyFont: { family: MONO, size: 13, weight: 'bold' },
          callbacks: {
            label: (item) =>
              `$${item.parsed.y.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
          },
        },
      },
    }),
    []
  );

  return (
    <div className="chart-wrap">
      <Line ref={chartRef} data={chartData} options={options} />
    </div>
  );
}

// Expand a #rrggbb hex to an rgba() string with the given alpha.
function hexToRgba(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
