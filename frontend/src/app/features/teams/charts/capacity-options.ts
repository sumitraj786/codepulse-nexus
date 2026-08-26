import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

const textSecondary = '#8888A0';
const gridColor = '#2A2A4A';

export function buildCapacityBarOption(
  data: { sprint: string; allocated: number; available: number }[],
): EChartsOption {
  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: gridColor,
      textStyle: { color: '#F0F0F5' },
      formatter: (params: unknown) => {
        const arr = params as { seriesName: string; value: number }[];
        return arr.map((p) => `${p.seriesName}: ${p.value}%`).join('<br/>');
      },
    },
    legend: {
      data: ['Allocated', 'Available'],
      textStyle: { color: textSecondary, fontSize: 12 },
      bottom: 0,
    },
    grid: { left: 16, right: 16, top: 16, bottom: 40 },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.sprint),
      axisLine: { lineStyle: { color: gridColor } },
      axisLabel: { color: textSecondary, fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      max: 100,
      splitLine: { lineStyle: { color: gridColor } },
      axisLabel: { color: textSecondary, fontSize: 11, formatter: '{value}%' },
    },
    series: [
      {
        name: 'Allocated',
        type: 'bar',
        stack: 'total',
        barWidth: 24,
        itemStyle: { color: '#E17055', borderRadius: [0, 0, 0, 0] },
        data: data.map((d) => d.allocated),
      },
      {
        name: 'Available',
        type: 'bar',
        stack: 'total',
        barWidth: 24,
        itemStyle: { color: '#2A2A4A', borderRadius: [4, 4, 0, 0] },
        data: data.map((d) => d.available - d.allocated),
      },
    ],
  };
}
