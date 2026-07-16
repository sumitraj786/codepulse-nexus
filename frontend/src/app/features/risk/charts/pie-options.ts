import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

const textSecondary = '#8888A0';

export function buildPieOption(data: { name: string; value: number; itemStyle: { color: string } }[]): EChartsOption {
  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: '#2A2A4A',
      textStyle: { color: '#F0F0F5' },
      formatter: '{b}: {c} ({d}%)',
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '75%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        padAngle: 2,
        itemStyle: {
          borderRadius: 4,
          borderColor: 'rgba(10, 10, 15, 0.8)',
          borderWidth: 2,
        },
        label: {
          show: true,
          color: textSecondary,
          fontSize: 12,
          formatter: '{b}',
        },
        labelLine: {
          lineStyle: { color: textSecondary },
        },
        data,
      },
    ],
  };
}
