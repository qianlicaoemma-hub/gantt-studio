import { useCallback, useEffect, useMemo, useState } from 'react'
import type { AppWorkspace, GanttSheet, GanttState, MarkerKind, Task, TaskDayMarker, Team } from './types'
import { clearWorkspaceStorage, createEmptySheet, loadWorkspace, saveWorkspace } from './storage'
import { createInitialWorkspace } from './seed'

const PALETTE = [
  '#6366f1',
  '#22c55e',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#a855f7',
]

function nextTeamColor(teams: Team[]): string {
  const used = new Set(teams.map((t) => t.color))
  for (const c of PALETTE) {
    if (!used.has(c)) return c
  }
  const h = Math.floor(Math.random() * 360)
  return `hsl(${h} 65% 52%)`
}

function updateActiveSheet(ws: AppWorkspace, fn: (s: GanttSheet) => GanttSheet): AppWorkspace {
  const idx = ws.sheets.findIndex((s) => s.id === ws.activeSheetId)
  if (idx < 0) return ws
  const sheets = [...ws.sheets]
  sheets[idx] = fn(sheets[idx])
  return { ...ws, sheets }
}

export function useGanttData() {
  const [workspace, setWorkspace] = useState<AppWorkspace>(() => loadWorkspace())

  const activeSheet = useMemo(() => {
    return workspace.sheets.find((s) => s.id === workspace.activeSheetId) ?? workspace.sheets[0]
  }, [workspace])

  useEffect(() => {
    saveWorkspace(workspace)
  }, [workspace])

  const setActiveSheetId = useCallback((id: string) => {
    setWorkspace((ws) => (ws.sheets.some((s) => s.id === id) ? { ...ws, activeSheetId: id } : ws))
  }, [])

  const addSheet = useCallback(() => {
    const n = workspace.sheets.length + 1
    const name = `表 ${n}`
    const sheet = createEmptySheet(name)
    setWorkspace((ws) => ({
      sheets: [...ws.sheets, sheet],
      activeSheetId: sheet.id,
    }))
  }, [workspace.sheets.length])

  const renameSheet = useCallback((id: string, name: string) => {
    const trimmed = name.trim()
    if (!trimmed) return
    setWorkspace((ws) => ({
      ...ws,
      sheets: ws.sheets.map((s) => (s.id === id ? { ...s, name: trimmed } : s)),
    }))
  }, [])

  const removeSheet = useCallback((id: string) => {
    setWorkspace((ws) => {
      if (ws.sheets.length <= 1) {
        window.alert('至少保留一张表。')
        return ws
      }
      if (!window.confirm('确定删除该表？表内数据将一并删除。')) return ws
      const sheets = ws.sheets.filter((s) => s.id !== id)
      let activeSheetId = ws.activeSheetId
      if (activeSheetId === id) {
        activeSheetId = sheets[0]?.id ?? activeSheetId
      }
      return { sheets, activeSheetId }
    })
  }, [])

  const addTeam = useCallback((name: string) => {
    const trimmed = name.trim()
    if (!trimmed) return
    setWorkspace((ws) =>
      updateActiveSheet(ws, (s) => ({
        ...s,
        teams: [...s.teams, { id: crypto.randomUUID(), name: trimmed, color: nextTeamColor(s.teams) }],
      })),
    )
  }, [])

  const updateTeam = useCallback((id: string, patch: Partial<Pick<Team, 'name' | 'color'>>) => {
    setWorkspace((ws) =>
      updateActiveSheet(ws, (s) => ({
        ...s,
        teams: s.teams.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),
    )
  }, [])

  const deleteTeam = useCallback((id: string) => {
    if (!window.confirm('确定删除该团队？其下所有任务也会被删除。')) return
    setWorkspace((ws) =>
      updateActiveSheet(ws, (s) => {
        const taskIds = new Set(s.tasks.filter((t) => t.teamId === id).map((t) => t.id))
        return {
          ...s,
          teams: s.teams.filter((t) => t.id !== id),
          tasks: s.tasks.filter((t) => t.teamId !== id),
          markers: s.markers.filter((m) => !taskIds.has(m.taskId)),
        }
      }),
    )
  }, [])

  const addTask = useCallback((task: Omit<Task, 'id'>) => {
    setWorkspace((ws) =>
      updateActiveSheet(ws, (s) => ({
        ...s,
        tasks: [...s.tasks, { ...task, id: crypto.randomUUID() }],
      })),
    )
  }, [])

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setWorkspace((ws) =>
      updateActiveSheet(ws, (s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),
    )
  }, [])

  const deleteTask = useCallback((id: string) => {
    if (!window.confirm('确定删除该任务？')) return
    setWorkspace((ws) =>
      updateActiveSheet(ws, (s) => ({
        ...s,
        tasks: s.tasks.filter((t) => t.id !== id),
        markers: s.markers.filter((m) => m.taskId !== id),
      })),
    )
  }, [])

  const upsertMarker = useCallback((taskId: string, date: string, kind: MarkerKind, note: string) => {
    const text = note.trim()
    setWorkspace((ws) =>
      updateActiveSheet(ws, (s) => {
        const existing = s.markers.find((m) => m.taskId === taskId && m.date === date)
        const next: TaskDayMarker = {
          id: existing?.id ?? crypto.randomUUID(),
          taskId,
          date,
          kind,
          note: text,
        }
        const rest = s.markers.filter((m) => !(m.taskId === taskId && m.date === date))
        return { ...s, markers: [...rest, next] }
      }),
    )
  }, [])

  const removeMarker = useCallback((id: string) => {
    setWorkspace((ws) =>
      updateActiveSheet(ws, (s) => ({
        ...s,
        markers: s.markers.filter((m) => m.id !== id),
      })),
    )
  }, [])

  const resetDemo = useCallback(() => {
    if (!window.confirm('将清空本地数据并恢复示例（单张示例表），是否继续？')) return
    clearWorkspaceStorage()
    setWorkspace(createInitialWorkspace())
  }, [])

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `gantt-studio-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }, [workspace])

  const importJson = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as unknown
        if (parsed && typeof parsed === 'object' && Array.isArray((parsed as AppWorkspace).sheets)) {
          const w = parsed as AppWorkspace
          if (!w.sheets.length) {
            window.alert('文件中没有可用的表')
            return
          }
          const sheets: GanttSheet[] = w.sheets.map((sh) => ({
            id: typeof sh.id === 'string' ? sh.id : crypto.randomUUID(),
            name: typeof sh.name === 'string' && sh.name.trim() ? sh.name.trim() : '未命名',
            teams: Array.isArray(sh.teams) ? sh.teams : [],
            tasks: Array.isArray(sh.tasks) ? sh.tasks : [],
            markers: Array.isArray(sh.markers) ? sh.markers : [],
          }))
          const activeId =
            typeof w.activeSheetId === 'string' && sheets.some((s) => s.id === w.activeSheetId)
              ? w.activeSheetId
              : sheets[0].id
          setWorkspace({ sheets, activeSheetId: activeId })
          return
        }
        const single = parsed as GanttState
        if (Array.isArray(single.teams) && Array.isArray(single.tasks)) {
          if (!Array.isArray(single.markers)) single.markers = []
          const merged: GanttSheet = {
            ...createEmptySheet('导入的表'),
            teams: single.teams,
            tasks: single.tasks,
            markers: single.markers,
          }
          setWorkspace((ws) => ({
            sheets: [...ws.sheets, merged],
            activeSheetId: merged.id,
          }))
          return
        }
        window.alert('文件格式不正确')
      } catch {
        window.alert('无法解析 JSON')
      }
    }
    reader.readAsText(file)
  }, [])

  return {
    workspace,
    activeSheet,
    setActiveSheetId,
    addSheet,
    renameSheet,
    removeSheet,
    addTeam,
    updateTeam,
    deleteTeam,
    addTask,
    updateTask,
    deleteTask,
    upsertMarker,
    removeMarker,
    resetDemo,
    exportJson,
    importJson,
  }
}
