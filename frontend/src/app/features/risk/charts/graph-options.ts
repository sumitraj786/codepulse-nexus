import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { RiskGraphNode, RiskGraphLink } from '../models/risk.models';

const nodeColors: Record<string, string> = {
  low: '#00B894',
  medium: '#FDCB6E',
  high: '#E17055',
};

const nodeSizes: Record<string, number> = {
  project: 48,
  sprint: 36,
  team: 32,
  task: 24,
};

const categoryMap: Record<string, number> = {
  project: 0,
  sprint: 1,
  team: 2,
  task: 3,
};

export function buildGraphOption(
  nodes: RiskGraphNode[],
  links: RiskGraphLink[],
): EChartsOption {
  const categories = [
    { name: 'Project', itemStyle: { color: '#6C5CE7' } },
    { name: 'Sprint', itemStyle: { color: '#00D2D3' } },
    { name: 'Team', itemStyle: { color: '#00B894' } },
    { name: 'Task', itemStyle: { color: '#8888A0' } },
  ];

  return {
    tooltip: {
      backgroundColor: 'rgba(18, 18, 26, 0.95)',
      borderColor: '#2A2A4A',
      textStyle: { color: '#F0F0F5', fontSize: 12 },
      formatter: (params: unknown) => {
        const p = params as { data?: RiskGraphNode; value?: string; name?: string };
        if (p.data) {
          return `<strong>${p.data.name}</strong><br/>Type: ${p.data.type}<br/>Risk: ${p.data.riskLevel} (${p.data.riskScore})`;
        }
        return `${p.name ?? ''}`;
      },
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        force: {
          repulsion: 300,
          edgeLength: [80, 200],
          layoutAnimation: true,
          friction: 0.1,
        },
        roam: true,
        draggable: true,
        data: nodes.map((n) => ({
          ...n,
          symbolSize: nodeSizes[n.type] ?? 24,
          category: categoryMap[n.type] ?? 3,
          itemStyle: {
            color: nodeColors[n.riskLevel] ?? '#8888A0',
            shadowBlur: 10,
            shadowColor: nodeColors[n.riskLevel] + '60',
          },
          label: {
            show: true,
            color: '#F0F0F5',
            fontSize: 10,
            fontWeight: 500,
            position: 'bottom',
            distance: 4,
          },
        })),
        links: links.map((l) => ({
          source: l.source,
          target: l.target,
          value: l.value,
          lineStyle: {
            color: '#2A2A4A',
            width: 1.5,
            curveness: 0.2,
            opacity: 0.6,
          },
        })),
        categories,
        edgeSymbol: ['none', 'arrow'],
        edgeSymbolSize: [0, 8],
        emphasis: {
          focus: 'adjacency',
          lineStyle: { width: 3, color: '#6C5CE7' },
        },
      },
    ],
  };
}
