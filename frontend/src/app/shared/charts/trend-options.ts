import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { TrendConfig } from './chart-options';

const textSecondary = '#8888A0';
const gridColor = '#2A2A4A';

export function buildTrendOption(config: TrendConfig): EChartsOption {
  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: gridColor,
      textStyle: { color: '#F0F0F5', fontSize: 12 },
    },
    legend: {
      data: config.series.map((s) => s.name),
      textStyle: { color: textSecondary, fontSize: 12 },
      bottom: 0,
    },
    grid: {
      left: 16,
      right: 16,
      top: 16,
      bottom: 36,
    },
    xAxis: {
      type: 'category',
      data: config.labels,
      axisLine: { lineStyle: { color: gridColor } },
      axisLabel: { color: textSecondary, fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: gridColor } },
      axisLabel: { color: textSecondary, fontSize: 11 },
      nameTextStyle: { color: textSecondary },
    },
    series: config.series.map((s) => ({
      name: s.name,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2, color: s.color ?? '#6C5CE7' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: (s.color ?? '#6C5CE7') + '40' },
          { offset: 1, color: (s.color ?? '#6C5CE7') + '05' },
        ]),
      },
      data: s.data,
    })),
  };
}
