import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { fmtGroupLabel, fmtInt } from '../../utils/format.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const PLAN = 'rgba(45, 181, 163, 0.65)';
const AKTUAL = '#f2a33a';
const TEXT = '#a9bac4';
const GRID = '#22343f';

export function createChart(canvas, unit) {
  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [
        { label: 'Plan', data: [], backgroundColor: PLAN },
        { label: 'Aktual', data: [], backgroundColor: AKTUAL },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: { labels: { color: '#c9d6dd' } },
        tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${fmtInt(c.parsed.y)} ${unit}` } },
      },
      scales: {
        x: { ticks: { color: TEXT, maxRotation: 60 }, grid: { color: GRID } },
        y: {
          beginAtZero: true,
          title: { display: true, text: unit, color: TEXT },
          ticks: { color: TEXT, callback: (v) => fmtInt(v) },
          grid: { color: GRID },
        },
      },
    },
  });
}

export function updateChart(chart, groups, planKey, aktualKey) {
  chart.data.labels = groups.map((g) => fmtGroupLabel(g.key));
  chart.data.datasets[0].data = groups.map((g) => g[planKey]);
  chart.data.datasets[1].data = groups.map((g) => g[aktualKey]);
  chart.update();
}
