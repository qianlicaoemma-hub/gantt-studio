export type Team = {
  id: string
  name: string
  color: string
}

export type Task = {
  id: string
  teamId: string
  title: string
  /** YYYY-MM-DD */
  start: string
  /** YYYY-MM-DD */
  end: string
  /** 0–100 */
  progress: number
}

/** 单日标记：风险或事件备注（每个任务在同一天最多一条） */
export type MarkerKind = 'risk' | 'event'

export type TaskDayMarker = {
  id: string
  taskId: string
  /** YYYY-MM-DD */
  date: string
  kind: MarkerKind
  note: string
}

/** 单张甘特表（一个标签页） */
export type GanttSheet = {
  id: string
  name: string
  teams: Team[]
  tasks: Task[]
  markers: TaskDayMarker[]
}

/** 兼容旧版：仅含 teams/tasks/markers */
export type GanttState = {
  teams: Team[]
  tasks: Task[]
  markers: TaskDayMarker[]
}

/** 应用根状态：多张表 + 当前激活表 */
export type AppWorkspace = {
  sheets: GanttSheet[]
  activeSheetId: string
}
