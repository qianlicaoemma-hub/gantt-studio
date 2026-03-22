import { useMemo, useState } from 'react'
import { addDays, eachDay, formatDay, parseDay } from '../lib/dates'
import type { MarkerKind, Task, TaskDayMarker, Team } from '../types'

const DAY_W = 28
const ROW_TASK = 44
const ROW_TEAM = 36
const PAD_DAYS = 3

type Row =
  | { kind: 'team'; team: Team }
  | { kind: 'task'; team: Team; task: Task }

type Props = {
  teams: Team[]
  tasks: Task[]
  markers: TaskDayMarker[]
  onMarkerCommit: (taskId: string, date: string, kind: MarkerKind, note: string) => void
  onMarkerRemove: (id: string) => void
}

function buildRows(teams: Team[], tasks: Task[]): Row[] {
  const byTeam = new Map<string, Task[]>()
  for (const t of teams) byTeam.set(t.id, [])
  for (const t of tasks) {
    const list = byTeam.get(t.teamId)
    if (list) list.push(t)
  }
  const rows: Row[] = []
  for (const team of teams) {
    rows.push({ kind: 'team', team })
    const list = byTeam.get(team.id) ?? []
    list.sort((a, b) => a.start.localeCompare(b.start))
    for (const task of list) rows.push({ kind: 'task', team, task })
  }
  return rows
}

function rangeBounds(tasks: Task[]) {
  if (tasks.length === 0) {
    const t = new Date()
    const start = new Date(t.getFullYear(), t.getMonth(), t.getDate())
    return { from: addDays(start, -7), to: addDays(start, 30) }
  }
  let min = parseDay(tasks[0].start)
  let max = parseDay(tasks[0].end)
  for (const t of tasks) {
    const a = parseDay(t.start)
    const b = parseDay(t.end)
    if (a < min) min = a
    if (b > max) max = b
  }
  return { from: addDays(min, -PAD_DAYS), to: addDays(max, PAD_DAYS) }
}

type MarkerModalState = {
  taskId: string
  taskTitle: string
  date: string
  existing: TaskDayMarker | null
}

export function GanttBoard({ teams, tasks, markers, onMarkerCommit, onMarkerRemove }: Props) {
  const rows = useMemo(() => buildRows(teams, tasks), [teams, tasks])
  const { from, to } = useMemo(() => rangeBounds(tasks), [tasks])
  const days = useMemo(() => eachDay(from, to), [from, to])
  const totalW = days.length * DAY_W
  const fromKey = formatDay(from)

  const [modal, setModal] = useState<MarkerModalState | null>(null)

  const markersByTask = useMemo(() => {
    const m = new Map<string, TaskDayMarker[]>()
    for (const mk of markers) {
      const list = m.get(mk.taskId)
      if (list) list.push(mk)
      else m.set(mk.taskId, [mk])
    }
    return m
  }, [markers])

  return (
    <div className="gantt-board">
      <p className="gantt-hint">提示：在任务条上<strong>双击某一天</strong>，可标记风险或记录事件。</p>
      <div className="gantt-scroll-y">
        <div className="gantt-inner">
          <div className="gantt-labels">
            <div className="gantt-corner">任务 / 团队</div>
            {rows.map((row) => (
              <div
                key={row.kind === 'team' ? `team-${row.team.id}` : `task-${row.task.id}`}
                className={
                  row.kind === 'team' ? 'gantt-label gantt-label-team' : 'gantt-label gantt-label-task'
                }
                style={{ minHeight: row.kind === 'team' ? ROW_TEAM : ROW_TASK }}
              >
                {row.kind === 'team' ? (
                  <span className="gantt-team-line">
                    <span className="gantt-dot" style={{ background: row.team.color }} />
                    <span className="gantt-team-name">{row.team.name}</span>
                  </span>
                ) : (
                  <span className="gantt-task-title" title={row.task.title}>
                    {row.task.title}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="gantt-timeline-wrap">
            <div className="gantt-timeline" style={{ width: totalW }}>
              <div className="gantt-date-row" style={{ minHeight: ROW_TEAM }}>
                {days.map((d) => {
                  const wk = d.getDay()
                  const isWeekend = wk === 0 || wk === 6
                  return (
                    <div
                      key={formatDay(d)}
                      className={`gantt-date-cell${isWeekend ? ' gantt-wknd' : ''}`}
                      style={{ width: DAY_W }}
                    >
                      <span className="gantt-date-d">{d.getDate()}</span>
                      <span className="gantt-date-m">{d.getMonth() + 1}月</span>
                    </div>
                  )
                })}
              </div>
              {rows.map((row) => (
                <div
                  key={row.kind === 'team' ? `tr-${row.team.id}` : `tr-${row.task.id}`}
                  className={`gantt-chart-row${row.kind === 'team' ? ' gantt-chart-row-team' : ''}`}
                  style={{ minHeight: row.kind === 'team' ? ROW_TEAM : ROW_TASK }}
                >
                  <div className="gantt-grid-bg">
                    {days.map((d) => {
                      const wk = d.getDay()
                      const isWeekend = wk === 0 || wk === 6
                      return (
                        <div
                          key={formatDay(d)}
                          className={`gantt-grid-cell${isWeekend ? ' gantt-wknd' : ''}`}
                          style={{ width: DAY_W }}
                        />
                      )
                    })}
                  </div>
                  {row.kind === 'task' && (
                    <TaskBar
                      task={row.task}
                      team={row.team}
                      fromKey={fromKey}
                      dayCount={days.length}
                      taskMarkers={markersByTask.get(row.task.id) ?? []}
                      onDayDoubleClick={(date) =>
                        setModal({
                          taskId: row.task.id,
                          taskTitle: row.task.title,
                          date,
                          existing: markers.find((m) => m.taskId === row.task.id && m.date === date) ?? null,
                        })
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {modal && (
        <MarkerModal
          key={`${modal.taskId}-${modal.date}`}
          state={modal}
          onClose={() => setModal(null)}
          onSave={(kind, note) => {
            onMarkerCommit(modal.taskId, modal.date, kind, note)
            setModal(null)
          }}
          onDelete={() => {
            if (modal.existing) onMarkerRemove(modal.existing.id)
            setModal(null)
          }}
        />
      )}
    </div>
  )
}

function dayIndexFrom(fromKey: string, iso: string): number {
  const a = parseDay(fromKey)
  const b = parseDay(iso)
  const ms = 24 * 60 * 60 * 1000
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.floor((ub - ua) / ms)
}

function TaskBar({
  task,
  team,
  fromKey,
  dayCount,
  taskMarkers,
  onDayDoubleClick,
}: {
  task: Task
  team: Team
  fromKey: string
  dayCount: number
  taskMarkers: TaskDayMarker[]
  onDayDoubleClick: (date: string) => void
}) {
  const start = task.start
  const end = task.end
  let startIdx = dayIndexFrom(fromKey, start)
  let endIdx = dayIndexFrom(fromKey, end)
  if (endIdx < startIdx) [startIdx, endIdx] = [endIdx, startIdx]
  startIdx = Math.max(0, startIdx)
  endIdx = Math.min(dayCount - 1, endIdx)
  const left = startIdx * DAY_W
  const width = Math.max(DAY_W, (endIdx - startIdx + 1) * DAY_W)
  const p = Math.min(100, Math.max(0, task.progress))

  const markerByDate = useMemo(() => {
    const map = new Map<string, TaskDayMarker>()
    for (const m of taskMarkers) map.set(m.date, m)
    return map
  }, [taskMarkers])

  const daySlots = useMemo(() => {
    const slots: { dayIdx: number; dateStr: string }[] = []
    for (let d = startIdx; d <= endIdx; d++) {
      slots.push({
        dayIdx: d,
        dateStr: formatDay(addDays(parseDay(fromKey), d)),
      })
    }
    return slots
  }, [startIdx, endIdx, fromKey])

  return (
    <div className="gantt-bar-wrap" style={{ left, width }}>
      <div className="gantt-bar" style={{ borderColor: team.color }}>
        <div
          className="gantt-bar-planned"
          style={{
            background: `${team.color}33`,
          }}
        />
        <div
          className="gantt-bar-done"
          style={{
            width: `${p}%`,
            background: team.color,
          }}
        />
      </div>
      <span className="gantt-bar-pct">{p}%</span>
      <div className="gantt-day-hits-row" aria-hidden>
        {daySlots.map(({ dayIdx, dateStr }) => {
          const mk = markerByDate.get(dateStr)
          const offset = (dayIdx - startIdx) * DAY_W
          return (
            <button
              key={dateStr}
              type="button"
              className="gantt-day-hit"
              style={{ left: offset, width: DAY_W }}
              aria-label={mk ? `标记：${mk.note}` : `双击添加标记，${dateStr}`}
              title={mk ? `${mk.kind === 'risk' ? '风险' : '事件'}：${mk.note}` : '双击添加标记'}
              onDoubleClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onDayDoubleClick(dateStr)
              }}
            >
              {mk && (
                <span
                  className={mk.kind === 'risk' ? 'gantt-marker gantt-marker-risk' : 'gantt-marker gantt-marker-event'}
                >
                  {mk.kind === 'risk' ? '⚠' : '◎'}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function MarkerModal({
  state,
  onClose,
  onSave,
  onDelete,
}: {
  state: MarkerModalState
  onClose: () => void
  onSave: (kind: MarkerKind, note: string) => void
  onDelete: () => void
}) {
  const [kind, setKind] = useState<MarkerKind>(state.existing?.kind ?? 'risk')
  const [note, setNote] = useState(state.existing?.note ?? '')

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="marker-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="marker-modal-title">日期标记</h3>
        <p className="marker-modal-meta">
          任务：{state.taskTitle}
          <br />
          日期：{state.date}
        </p>
        <div className="marker-kind-row">
          <label className="marker-kind-option">
            <input
              type="radio"
              name="mk"
              checked={kind === 'risk'}
              onChange={() => setKind('risk')}
            />
            风险
          </label>
          <label className="marker-kind-option">
            <input
              type="radio"
              name="mk"
              checked={kind === 'event'}
              onChange={() => setKind('event')}
            />
            事件 / 备注
          </label>
        </div>
        <label className="field">
          <span>说明</span>
          <textarea
            className="input textarea"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="例如：依赖方延期、评审时间、里程碑等"
          />
        </label>
        <div className="modal-actions">
          {state.existing && (
            <button type="button" className="btn btn-danger-ghost" onClick={onDelete}>
              删除标记
            </button>
          )}
          <span className="modal-actions-spacer" />
          <button type="button" className="btn" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (!note.trim()) {
                window.alert('请填写说明，或删除该标记。')
                return
              }
              onSave(kind, note)
            }}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
