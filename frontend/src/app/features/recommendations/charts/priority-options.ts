import type { EChartsOption } from 'echarts';

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#E17055',
  high: '#FDCB6E',
  medium: '#74B9FF',
  low: '#00B894',
};

export function buildPriorityDonutOptions(
  data: { priority: string; count: number }[],
): EChartsOption {
  const total = data.reduce((s, d) => s + d.count, 0);
  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(30, 30, 50, 0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      textStyle: { color: '#eee', fontSize: 12 },
      formatter: (p: unknown) => {
        const pt = p as { name: string; value: number; percent: number };
        return `<strong>${pt.name}</strong><br/>${pt.value} (${pt.percent}%)`;
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['55%', '75%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        padAngle: 2,
        itemStyle: {
          borderRadius: 6,
          borderColor: 'rgba(15,15,35,0.6)',
          borderWidth: 2,
        },
        label: {
          show: true,
          color: '#bbb',
          fontSize: 11,
          formatter: (p: unknown) => {
            const pt = p as { name: string; percent: number };
            return `${pt.name}\n${pt.percent.toFixed(0)}%`;
          },
        },
        labelLine: { lineStyle: { color: 'rgba(255,255,255,0.15)' } },
        data: data.map((d) => ({
          name: d.priority.charAt(0).toUpperCase() + d.priority.slice(1),
          value: d.count,
          itemStyle: { color: PRIORITY_COLORS[d.priority] ?? '#636e72' },
        })),
      },
    ],
    graphic: total > 0
      ? [
          {
            type: 'text',
            left: 'center',
            top: '48%',
            style: {
              text: `${total}`,
              fill: '#eee',
              font: 'bold 28px Inter, sans-serif',
              textAlign: 'center',
              textVerticalAlign: 'middle',
            },
          },
          {
            type: 'text',
            left: 'center',
            top: '58%',
            style: {
              text: 'Total',
              fill: '#888',
              font: '12px Inter, sans-serif',
              textAlign: 'center',
              textVerticalAlign: 'middle',
            },
          },
        ]
      : [],
  } as EChartsOption;
}
