import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { RadarConfig } from './chart-options';

const gridColor = '#2A2A4A';
const textSecondary = '#8888A0';
const primaryColor = '#6C5CE7';

export function buildRadarOption(config: RadarConfig): EChartsOption {
  return {
    tooltip: {
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: gridColor,
      textStyle: { color: '#F0F0F5', fontSize: 12 },
    },
    radar: {
      indicator: config.indicators.map((ind) => ({
        name: ind.name,
        max: ind.max,
      })),
      shape: 'polygon',
      splitNumber: 4,
      axisName: {
        color: textSecondary,
        fontSize: 11,
      },
      splitLine: {
        lineStyle: { color: gridColor },
      },
      splitArea: {
        areaStyle: {
          color: ['rgba(108, 92, 231, 0.02)', 'rgba(108, 92, 231, 0.05)'],
        },
      },
      axisLine: {
        lineStyle: { color: gridColor },
      },
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: config.values,
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: primaryColor + '60' },
                { offset: 1, color: primaryColor + '10' },
              ]),
            },
            lineStyle: { color: primaryColor, width: 2 },
            itemStyle: { color: primaryColor },
          },
        ],
      },
    ],
  };
}
