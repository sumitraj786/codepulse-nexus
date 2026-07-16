import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { HeatmapConfig } from './chart-options';

const gridColor = '#2A2A4A';
const textSecondary = '#8888A0';

export function buildHeatmapOption(config: HeatmapConfig): EChartsOption {
  const data: [number, number, number][] = [];
  for (let i = 0; i < config.yLabels.length; i++) {
    for (let j = 0; j < config.xLabels.length; j++) {
      data.push([j, i, config.matrixData[i]?.[j] ?? 0]);
    }
  }

  return {
    tooltip: {
      position: 'top',
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: gridColor,
      textStyle: { color: '#F0F0F5', fontSize: 12 },
      formatter: (params: unknown) => {
        const p = params as { value: [number, number, number] };
        const [x, y, v] = p.value;
        return `${config.yLabels[y]} › ${config.xLabels[x]}<br/>Score: <strong>${v}</strong>`;
      },
    },
    grid: {
      left: 72,
      right: 32,
      top: 8,
      bottom: 32,
    },
    xAxis: {
      type: 'category',
      data: config.xLabels,
      splitArea: { show: true },
      axisLabel: { color: textSecondary, fontSize: 11 },
      axisLine: { lineStyle: { color: gridColor } },
    },
    yAxis: {
      type: 'category',
      data: config.yLabels,
      splitArea: { show: true },
      axisLabel: { color: textSecondary, fontSize: 11 },
      axisLine: { lineStyle: { color: gridColor } },
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: {
        color: ['#00B894', '#FDCB6E', '#E17055'],
      },
      textStyle: { color: textSecondary },
    },
    series: [
      {
        type: 'heatmap',
        data,
        label: { show: false },
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' },
        },
      },
    ],
  };
}
