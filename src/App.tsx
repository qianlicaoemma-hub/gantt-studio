import { useRef, useState } from 'react'
import { GanttBoard } from './components/GanttBoard'
import { SheetTabs } from './components/SheetTabs'
import { Sidebar } from './components/Sidebar'
import { exportPptImage } from './exportPptImage'
import { useGanttData } from './useGanttData'

function App() {
  const {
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
  } = useGanttData()
  const fileRef = useRef<HTMLInputElement>(null)
  const pptRef = useRef<HTMLDivElement>(null)
  const [exportingPng, setExportingPng] = useState(false)

  const handleExportPng = async () => {
    const el = pptRef.current
    if (!el) return
    setExportingPng(true)
    try {
      await exportPptImage(el)
    } catch {
      window.alert('导出图片失败，请稍后重试。')
    } finally {
      setExportingPng(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-brand">
          <span className="app-logo" aria-hidden>
            ▤
          </span>
          <div>
            <h1 className="app-title">甘特协作</h1>
            <p className="app-sub">多表标签 · 多团队任务 · 时间轴与进展</p>
          </div>
        </div>
        <div className="app-toolbar">
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            导入 JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) importJson(f)
              e.target.value = ''
            }}
          />
          <button type="button" className="btn" onClick={exportJson}>
            导出 JSON
          </button>
          <button
            type="button"
            className="btn btn-accent"
            disabled={exportingPng || !activeSheet || activeSheet.teams.length === 0}
            onClick={handleExportPng}
          >
            {exportingPng ? '导出中…' : '导出 PPT 图片'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={resetDemo}>
            恢复示例
          </button>
        </div>
      </header>

      <div className="app-tabs-row">
        <SheetTabs
          sheets={workspace.sheets}
          activeId={workspace.activeSheetId}
          onSelect={setActiveSheetId}
          onAdd={addSheet}
          onRename={renameSheet}
          onRemove={removeSheet}
        />
      </div>

      <main className="app-main">
        <Sidebar
          teams={activeSheet?.teams ?? []}
          tasks={activeSheet?.tasks ?? []}
          onAddTeam={addTeam}
          onUpdateTeam={updateTeam}
          onDeleteTeam={deleteTeam}
          onAddTask={addTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
        />
        <section className="app-chart ppt-export-target" ref={pptRef}>
          {!activeSheet || activeSheet.teams.length === 0 ? (
            <div className="empty-chart">
              <p>
                {activeSheet && activeSheet.teams.length === 0
                  ? '当前表还没有团队。请在左侧添加团队与任务。'
                  : '暂无数据。'}
              </p>
            </div>
          ) : (
            <>
              <div className="ppt-export-banner">
                <span className="ppt-export-title">甘特协作 · {activeSheet.name}</span>
                <span className="ppt-export-meta">{new Date().toLocaleString('zh-CN')}</span>
              </div>
              <GanttBoard
                teams={activeSheet.teams}
                tasks={activeSheet.tasks}
                markers={activeSheet.markers}
                onMarkerCommit={upsertMarker}
                onMarkerRemove={removeMarker}
              />
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
