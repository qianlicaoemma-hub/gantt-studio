import { useState } from 'react'
import { addDays, formatDay, startOfToday } from '../lib/dates'
import type { Task, Team } from '../types'

type Props = {
  teams: Team[]
  tasks: Task[]
  onAddTeam: (name: string) => void
  onUpdateTeam: (id: string, patch: Partial<Pick<Team, 'name' | 'color'>>) => void
  onDeleteTeam: (id: string) => void
  onAddTask: (t: Omit<Task, 'id'>) => void
  onUpdateTask: (id: string, patch: Partial<Task>) => void
  onDeleteTask: (id: string) => void
}

export function Sidebar({
  teams,
  tasks,
  onAddTeam,
  onUpdateTeam,
  onDeleteTeam,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}: Props) {
  const [teamName, setTeamName] = useState('')
  const [editingTeam, setEditingTeam] = useState<Team | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [addingTaskForTeamId, setAddingTaskForTeamId] = useState<string | null>(null)

  return (
    <aside className="sidebar">
      <div className="sidebar-block">
        <h2 className="sidebar-heading">团队</h2>
        <form
          className="sidebar-form"
          onSubmit={(e) => {
            e.preventDefault()
            onAddTeam(teamName)
            setTeamName('')
          }}
        >
          <input
            className="input"
            placeholder="新团队名称"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            添加团队
          </button>
        </form>
        <ul className="team-list">
          {teams.map((team) => {
            const teamTasks = tasks.filter((t) => t.teamId === team.id)
            return (
              <li key={team.id} className="team-card">
                <div className="team-card-head">
                  <span className="gantt-dot" style={{ background: team.color }} />
                  <span className="team-card-name">{team.name}</span>
                  <span className="team-card-meta">{teamTasks.length} 个任务</span>
                  <div className="team-card-actions">
                    <button
                      type="button"
                      className="btn-text"
                      onClick={() => setEditingTeam(team)}
                    >
                      编辑
                    </button>
                    <button type="button" className="btn-text danger" onClick={() => onDeleteTeam(team.id)}>
                      删除
                    </button>
                  </div>
                </div>
                <div className="team-card-toolbar">
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => {
                      setAddingTaskForTeamId(team.id)
                      setEditingTask(null)
                    }}
                  >
                    + 任务
                  </button>
                </div>
                <ul className="task-list">
                  {teamTasks.map((t) => (
                    <li key={t.id} className="task-item">
                      <div className="task-item-main">
                        <span className="task-item-title">{t.title}</span>
                        <span className="task-item-pct">{t.progress}%</span>
                      </div>
                      <div className="task-item-dates">
                        {t.start} → {t.end}
                      </div>
                      <div className="task-item-actions">
                        <button type="button" className="btn-text" onClick={() => setEditingTask(t)}>
                          编辑
                        </button>
                        <button type="button" className="btn-text danger" onClick={() => onDeleteTask(t.id)}>
                          删除
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
      </div>

      {editingTeam && (
        <TeamModal
          team={editingTeam}
          onClose={() => setEditingTeam(null)}
          onSave={(patch) => {
            onUpdateTeam(editingTeam.id, patch)
            setEditingTeam(null)
          }}
        />
      )}

      {(addingTaskForTeamId || editingTask) && (
        <TaskModal
          key={editingTask?.id ?? `new-${addingTaskForTeamId}`}
          teams={teams}
          defaultTeamId={addingTaskForTeamId ?? editingTask!.teamId}
          task={editingTask}
          onClose={() => {
            setAddingTaskForTeamId(null)
            setEditingTask(null)
          }}
          onSave={(payload) => {
            if (editingTask) onUpdateTask(editingTask.id, payload)
            else onAddTask(payload as Omit<Task, 'id'>)
            setAddingTaskForTeamId(null)
            setEditingTask(null)
          }}
        />
      )}
    </aside>
  )
}

function TeamModal({
  team,
  onClose,
  onSave,
}: {
  team: Team
  onClose: () => void
  onSave: (patch: Partial<Pick<Team, 'name' | 'color'>>) => void
}) {
  const [name, setName] = useState(team.name)
  const [color, setColor] = useState(team.color)

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="team-modal-title">编辑团队</h3>
        <label className="field">
          <span>名称</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>颜色</span>
          <input
            type="color"
            className="input-color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </label>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSave({ name: name.trim() || team.name, color })}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

function TaskModal({
  teams,
  defaultTeamId,
  task,
  onClose,
  onSave,
}: {
  teams: Team[]
  defaultTeamId: string
  task: Task | null
  onClose: () => void
  onSave: (payload: Omit<Task, 'id'> | Partial<Task>) => void
}) {
  const today = startOfToday()
  const [title, setTitle] = useState(task?.title ?? '')
  const [teamId, setTeamId] = useState(task?.teamId ?? defaultTeamId)
  const [start, setStart] = useState(task?.start ?? formatDay(today))
  const [end, setEnd] = useState(task?.end ?? formatDay(addDays(today, 7)))
  const [progress, setProgress] = useState(task?.progress ?? 0)

  const submit = () => {
    const t = title.trim()
    if (!t) {
      window.alert('请填写任务标题')
      return
    }
    if (!start || !end) {
      window.alert('请选择开始与结束日期')
      return
    }
    if (start > end) {
      window.alert('结束日期不能早于开始日期')
      return
    }
    const payload = {
      teamId,
      title: t,
      start,
      end,
      progress: Math.min(100, Math.max(0, Math.round(progress))),
    }
    onSave(payload)
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="task-modal-title">{task ? '编辑任务' : '新建任务'}</h3>
        <label className="field">
          <span>标题</span>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        </label>
        <label className="field">
          <span>所属团队</span>
          <select className="input" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
            {teams.map((tm) => (
              <option key={tm.id} value={tm.id}>
                {tm.name}
              </option>
            ))}
          </select>
        </label>
        <div className="field-row">
          <label className="field">
            <span>开始</span>
            <input className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label className="field">
            <span>结束</span>
            <input className="input" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>进展 {progress}%</span>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
          />
        </label>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            取消
          </button>
          <button type="button" className="btn btn-primary" onClick={submit}>
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
