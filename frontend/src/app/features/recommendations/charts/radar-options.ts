import type { EChartsOption } from 'echarts';

const RISK_DIMENSIONS = ['Severity', 'Urgency', 'Complexity', 'Scope', 'Business Impact'];

export function buildRadarOptions(riskFactors: string[], impactScore: number): EChartsOption {
  const values = riskFactors.length
    ? riskFactors.map((_, i) => {
        const base = impactScore;
        const variance = (i / riskFactors.length) * 30 - 15;
        return Math.min(100, Math.max(10, Math.round(base + variance)));
      })
    : [50, 50, 50, 50, 50];

  while (values.length < 5) values.push(50);
  const truncated = values.slice(0, 5);

  return {
    radar: {
      indicator: RISK_DIMENSIONS.map((name, i) => ({
        name,
        max: 100,
        color: i < 2 ? '#E17055' : i < 4 ? '#FDCB6E' : '#74B9FF',
      })),
      center: ['50%', '50%'],
      radius: '65%',
      axisName: { color: '#bbb', fontSize: 11 },
      splitArea: {
        areaStyle: { color: ['rgba(116,185,255,0.02)', 'rgba(116,185,255,0.05)'] },
      },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
    },
    series: [
      {
        type: 'radar',
        data: [{ value: truncated }],
        symbol: 'circle',
        symbolSize: 6,
        areaStyle: { color: 'rgba(116, 185, 255, 0.2)' },
        lineStyle: { color: '#74B9FF', width: 2 },
        itemStyle: { color: '#74B9FF' },
      },
    ],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(30, 30, 50, 0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      textStyle: { color: '#eee', fontSize: 12 },
    },
  } as EChartsOption;
}
