import type { GanttSheet } from '../types'

type Props = {
  sheets: GanttSheet[]
  activeId: string
  onSelect: (id: string) => void
  onAdd: () => void
  onRename: (id: string, name: string) => void
  onRemove: (id: string) => void
}

export function SheetTabs({ sheets, activeId, onSelect, onAdd, onRename, onRemove }: Props) {
  return (
    <div className="sheet-tabs" role="tablist" aria-label="甘特表">
      <div className="sheet-tabs-scroll">
        {sheets.map((s) => {
          const active = s.id === activeId
          return (
            <div key={s.id} className={`sheet-tab-wrap${active ? ' sheet-tab-wrap-active' : ''}`}>
              <button
                type="button"
                role="tab"
                aria-selected={active}
                className={`sheet-tab${active ? ' sheet-tab-active' : ''}`}
                onClick={() => onSelect(s.id)}
                onDoubleClick={(e) => {
                  e.preventDefault()
                  const next = window.prompt('重命名表', s.name)
                  if (next !== null) onRename(s.id, next)
                }}
                title="单击切换 · 双击重命名"
              >
                <span className="sheet-tab-label">{s.name}</span>
              </button>
              <button
                type="button"
                className="sheet-tab-close"
                aria-label={`删除 ${s.name}`}
                title="删除该表"
                onClick={(e) => {
                  e.stopPropagation()
                  onRemove(s.id)
                }}
              >
                ×
              </button>
            </div>
          )
        })}
      </div>
      <button type="button" className="sheet-tab-add btn btn-small" onClick={onAdd} title="新建一张表">
        + 新建表
      </button>
    </div>
  )
}
