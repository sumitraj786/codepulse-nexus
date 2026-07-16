import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

const textSecondary = '#8888A0';
const gridColor = '#2A2A4A';
const successColor = '#00B894';
const warnColor = '#FDCB6E';
const dangerColor = '#E17055';

export function buildWorkloadRadarOption(
  categories: { name: string; value: number }[],
): EChartsOption {
  const indicators = categories.map((c) => ({ name: c.name, max: 100 }));
  const values = categories.map((c) => c.value);

  return {
    tooltip: {
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: gridColor,
      textStyle: { color: '#F0F0F5' },
    },
    radar: {
      indicator: indicators,
      shape: 'polygon',
      splitNumber: 4,
      axisName: { color: textSecondary, fontSize: 11 },
      splitLine: { lineStyle: { color: gridColor } },
      splitArea: { areaStyle: { color: ['rgba(108,92,231,0.02)', 'rgba(108,92,231,0.05)'] } },
      axisLine: { lineStyle: { color: gridColor } },
    },
    series: [{
      type: 'radar',
      data: [{
        value: values,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#6C5CE7' + '60' },
            { offset: 1, color: '#6C5CE7' + '10' },
          ]),
        },
        lineStyle: { color: '#6C5CE7', width: 2 },
        itemStyle: { color: '#6C5CE7' },
      }],
    }],
  };
}
