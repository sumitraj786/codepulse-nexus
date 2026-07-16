import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { VelocityData } from '../models/teams.models';

const textSecondary = '#8888A0';
const gridColor = '#2A2A4A';

export function buildVelocityOption(data: VelocityData[]): EChartsOption {
  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: gridColor,
      textStyle: { color: '#F0F0F5' },
    },
    legend: {
      data: ['Planned', 'Completed', 'Forecast'],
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
      splitLine: { lineStyle: { color: gridColor } },
      axisLabel: { color: textSecondary, fontSize: 11 },
    },
    series: [
      {
        name: 'Planned',
        type: 'bar',
        barWidth: 12,
        barGap: '20%',
        itemStyle: { color: '#6C5CE7', borderRadius: [4, 4, 0, 0] },
        data: data.map((d) => d.planned),
      },
      {
        name: 'Completed',
        type: 'bar',
        barWidth: 12,
        itemStyle: { color: '#00B894', borderRadius: [4, 4, 0, 0] },
        data: data.map((d) => d.completed),
      },
      {
        name: 'Forecast',
        type: 'line',
        smooth: true,
        symbol: 'diamond',
        symbolSize: 8,
        lineStyle: { color: '#FDCB6E', width: 2, type: 'dashed' },
        itemStyle: { color: '#FDCB6E' },
        data: data.map((d) => d.forecast),
      },
    ],
  };
}
