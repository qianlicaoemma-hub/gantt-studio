import { addDays, formatDay, startOfToday } from './lib/dates'
import type { AppWorkspace, GanttSheet, GanttState } from './types'

const PALETTE = [
  '#6366f1',
  '#22c55e',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#a855f7',
]

export function createSeedTableData(): GanttState {
  const today = startOfToday()
  const teams = [
    { id: crypto.randomUUID(), name: '产品设计', color: PALETTE[0] },
    { id: crypto.randomUUID(), name: '前端开发', color: PALETTE[1] },
    { id: crypto.randomUUID(), name: '后端与数据', color: PALETTE[2] },
  ]
  const [t0, t1, t2] = teams
  const tasks = [
    {
      id: crypto.randomUUID(),
      teamId: t0.id,
      title: '需求澄清与原型',
      start: formatDay(today),
      end: formatDay(addDays(today, 6)),
      progress: 100,
    },
    {
      id: crypto.randomUUID(),
      teamId: t0.id,
      title: '交互与视觉稿',
      start: formatDay(addDays(today, 5)),
      end: formatDay(addDays(today, 14)),
      progress: 45,
    },
    {
      id: crypto.randomUUID(),
      teamId: t1.id,
      title: '页面与组件开发',
      start: formatDay(addDays(today, 3)),
      end: formatDay(addDays(today, 18)),
      progress: 30,
    },
    {
      id: crypto.randomUUID(),
      teamId: t1.id,
      title: '联调与性能优化',
      start: formatDay(addDays(today, 16)),
      end: formatDay(addDays(today, 26)),
      progress: 0,
    },
    {
      id: crypto.randomUUID(),
      teamId: t2.id,
      title: '接口与数据模型',
      start: formatDay(addDays(today, 1)),
      end: formatDay(addDays(today, 12)),
      progress: 60,
    },
  ]
  const markers = [
    {
      id: crypto.randomUUID(),
      taskId: tasks[2].id,
      date: formatDay(addDays(today, 8)),
      kind: 'risk' as const,
      note: '第三方接口 SLA 待确认',
    },
    {
      id: crypto.randomUUID(),
      taskId: tasks[1].id,
      date: formatDay(addDays(today, 10)),
      kind: 'event' as const,
      note: '设计评审会议',
    },
  ]
  return { teams, tasks, markers }
}

export function createSeedSheet(name = '示例表'): GanttSheet {
  const data = createSeedTableData()
  return {
    id: crypto.randomUUID(),
    name,
    ...data,
  }
}

export function createInitialWorkspace(): AppWorkspace {
  const sheet = createSeedSheet('示例表')
  return {
    sheets: [sheet],
    activeSheetId: sheet.id,
  }
}
