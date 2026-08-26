import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

const gridColor = '#2A2A4A';
const textSecondary = '#8888A0';

export interface TimelineEvent {
  date: string;
  event: string;
  type: 'risk_spike' | 'recommendation' | 'milestone';
  value?: number;
}

export function buildTimelineOption(events: TimelineEvent[]): EChartsOption {
  const colors: Record<string, string> = {
    risk_spike: '#E17055',
    recommendation: '#6C5CE7',
    milestone: '#00B894',
  };

  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: gridColor,
      textStyle: { color: '#F0F0F5', fontSize: 12 },
      formatter: (params: unknown) => {
        const p = params as { data: TimelineEvent; seriesName?: string };
        return `<strong>${p.data.date}</strong><br/>${p.data.event}`;
      },
    },
    xAxis: {
      type: 'time',
      axisLine: { lineStyle: { color: gridColor } },
      axisLabel: { color: textSecondary, fontSize: 11 },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: gridColor } },
      axisLabel: { color: textSecondary, fontSize: 11 },
    },
    series: [
      {
        type: 'scatter',
        symbolSize: (val: number[] | number) => {
          const v = Array.isArray(val) ? val[1] : 0;
          return 10 + Math.abs(v) * 0.3;
        },
        data: events.map((e) => ({
          value: [e.date, e.value ?? 0],
          itemStyle: { color: colors[e.type] ?? '#8888A0' },
          ...e,
        })),
        label: {
          show: true,
          formatter: (params: unknown) => {
            const p = params as { data: TimelineEvent };
            return p.data.event.length > 30
              ? p.data.event.slice(0, 28) + '…'
              : p.data.event;
          },
          color: textSecondary,
          fontSize: 10,
          position: 'right',
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(108, 92, 231, 0.5)',
          },
        },
      },
    ],
  };
}
