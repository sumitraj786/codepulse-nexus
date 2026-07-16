import type { EChartsOption } from 'echarts';
import type { TimelineWeekBucket } from '../models/recommendations.models';

export function buildTimelineOptions(buckets: TimelineWeekBucket[]): EChartsOption {
  const labels = buckets.map((b) => b.week);
  const createdData = buckets.map((b) => b.created);
  const resolvedData = buckets.map((b) => b.resolved);

  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 30, 50, 0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      textStyle: { color: '#eee', fontSize: 12 },
    },
    legend: {
      data: ['Created', 'Resolved'],
      textStyle: { color: '#aaa', fontSize: 12 },
      bottom: 0,
    },
    grid: { left: 48, right: 24, top: 16, bottom: 48 },
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: { color: '#888', fontSize: 11 },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      axisTick: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' } },
      axisLabel: { color: '#888', fontSize: 11 },
    },
    series: [
      {
        name: 'Created',
        type: 'bar',
        barWidth: '28%',
        barGap: '20%',
        itemStyle: {
          color: '#74B9FF',
          borderRadius: [4, 4, 0, 0],
          opacity: 0.8,
        },
        data: createdData,
      },
      {
        name: 'Resolved',
        type: 'bar',
        barWidth: '28%',
        itemStyle: {
          color: '#00B894',
          borderRadius: [4, 4, 0, 0],
          opacity: 0.8,
        },
        data: resolvedData,
      },
    ],
  } as EChartsOption;
}

export function buildTimelineScatterOptions(
  items: { date: string; priority: string; title: string }[],
): EChartsOption {
  const priorityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...items].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  const dates = sorted.map((s) => s.date);
  const values = sorted.map((s) => (priorityOrder[s.priority] ?? 2) + 1);

  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(30, 30, 50, 0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      textStyle: { color: '#eee', fontSize: 12 },
      formatter: (p: unknown) => {
        const pt = p as { dataIndex: number };
        const item = sorted[pt.dataIndex];
        if (!item) return '';
        const pLabel = item.priority.charAt(0).toUpperCase() + item.priority.slice(1);
        return `<strong>${item.title}</strong><br/>${pLabel} — ${new Date(item.date).toLocaleDateString()}`;
      },
    },
    grid: { left: 48, right: 24, top: 24, bottom: 48 },
    xAxis: {
      type: 'time',
      axisLabel: { color: '#888', fontSize: 11 },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 5,
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' } },
      axisLabel: {
        color: '#888',
        fontSize: 11,
        formatter: (v: number) =>
          v >= 4 ? 'Critical' : v >= 3 ? 'High' : v >= 2 ? 'Medium' : 'Low',
      },
    },
    series: [
      {
        type: 'scatter',
        symbolSize: (v: number) => 8 + v * 6,
        itemStyle: {
          color: (p: unknown) => {
            const pt = p as { dataIndex: number };
            const item = sorted[pt.dataIndex];
            if (!item) return '#636e72';
            return item.priority === 'critical' ? '#E17055'
              : item.priority === 'high' ? '#FDCB6E'
              : item.priority === 'medium' ? '#74B9FF'
              : '#00B894';
          },
          opacity: 0.8,
        },
        data: dates.map((d, i) => [d, values[i]]),
      },
    ],
  } as EChartsOption;
}
