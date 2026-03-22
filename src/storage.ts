import type { AppWorkspace, GanttSheet, GanttState } from './types'
import { createInitialWorkspace, createSeedSheet } from './seed'

const KEY_V2 = 'gantt-studio-v2'
const KEY_V1 = 'gantt-studio-v1'

function isGanttState(x: unknown): x is GanttState {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  return Array.isArray(o.teams) && Array.isArray(o.tasks)
}

function isWorkspace(x: unknown): x is AppWorkspace {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  if (!Array.isArray(o.sheets) || typeof o.activeSheetId !== 'string') return false
  return o.sheets.length > 0
}

function migrateV1ToWorkspace(data: GanttState): AppWorkspace {
  const id = crypto.randomUUID()
  const sheet: GanttSheet = {
    id,
    name: '默认表',
    teams: data.teams,
    tasks: data.tasks,
    markers: Array.isArray(data.markers) ? data.markers : [],
  }
  return { sheets: [sheet], activeSheetId: id }
}

function normalizeSheet(s: Partial<GanttSheet> & { id?: string }): GanttSheet | null {
  if (!s || typeof s !== 'object') return null
  const id = typeof s.id === 'string' ? s.id : crypto.randomUUID()
  const name = typeof s.name === 'string' && s.name.trim() ? s.name.trim() : '未命名'
  const teams = Array.isArray(s.teams) ? s.teams : []
  const tasks = Array.isArray(s.tasks) ? s.tasks : []
  const markers = Array.isArray(s.markers) ? s.markers : []
  return { id, name, teams, tasks, markers }
}

export function loadWorkspace(): AppWorkspace {
  try {
    const raw2 = localStorage.getItem(KEY_V2)
    if (raw2) {
      const parsed = JSON.parse(raw2) as unknown
      if (isWorkspace(parsed)) {
        const sheets = parsed.sheets.map((sh) => normalizeSheet(sh)).filter(Boolean) as GanttSheet[]
        let active = parsed.activeSheetId
        if (sheets.length === 0) return createInitialWorkspace()
        if (!sheets.some((s) => s.id === active)) active = sheets[0].id
        return { sheets, activeSheetId: active }
      }
    }

    const raw1 = localStorage.getItem(KEY_V1)
    if (raw1) {
      const parsed = JSON.parse(raw1) as unknown
      if (isGanttState(parsed)) {
        if (!Array.isArray(parsed.markers)) parsed.markers = []
        const ws = migrateV1ToWorkspace(parsed)
        saveWorkspace(ws)
        localStorage.removeItem(KEY_V1)
        return ws
      }
    }
  } catch {
    /* fallthrough */
  }

  return createInitialWorkspace()
}

export function saveWorkspace(ws: AppWorkspace) {
  localStorage.setItem(KEY_V2, JSON.stringify(ws))
}

export function clearWorkspaceStorage() {
  localStorage.removeItem(KEY_V2)
  localStorage.removeItem(KEY_V1)
}

/** 新建空表（无团队） */
export function createEmptySheet(name: string): GanttSheet {
  return {
    id: crypto.randomUUID(),
    name: name.trim() || '新表',
    teams: [],
    tasks: [],
    markers: [],
  }
}

export { createSeedSheet }
