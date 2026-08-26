import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { GaugeConfig } from './chart-options';

const primaryColor = '#6C5CE7';
const successColor = '#00B894';
const warningColor = '#FDCB6E';
const dangerColor = '#E17055';
const textSecondary = '#8888A0';
const textMuted = '#555570';
const gridColor = '#2A2A4A';

export function buildGaugeOption(
  value: number,
  config?: GaugeConfig,
): EChartsOption {
  const min = config?.min ?? 0;
  const max = config?.max ?? 100;
  const level = config?.riskLevel ?? classifyRisk(value);

  const color = level === 'low' ? successColor
    : level === 'medium' ? warningColor
    : dangerColor;

  return {
    series: [
      {
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        min,
        max,
        pointer: { show: true, length: '60%', width: 4 },
        progress: {
          show: true,
          width: 12,
          itemStyle: { color },
        },
        axisLine: {
          lineStyle: {
            width: 12,
            color: [
              [0.4, successColor],
              [0.7, warningColor],
              [1, dangerColor],
            ],
          },
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          valueAnimation: true,
          formatter: `{value}%`,
          color: '#F0F0F5',
          fontSize: 28,
          fontWeight: 600,
          fontFamily: 'JetBrains Mono, monospace',
          offsetCenter: [0, '50%'],
        },
        title: {
          offsetCenter: [0, '80%'],
          fontSize: 12,
          color: textSecondary,
          fontFamily: 'Inter, sans-serif',
        },
        data: [{ value, name: level.toUpperCase() }],
      },
    ],
  };
}

export function classifyRisk(value: number): 'low' | 'medium' | 'high' {
  if (value >= 70) return 'high';
  if (value >= 40) return 'medium';
  return 'low';
}
