import html2canvas from 'html2canvas'

/** 导出适合嵌入 PPT 的 PNG（白底、2× 分辨率，展开甘特纵向滚动区域） */
export async function exportPptImage(element: HTMLElement): Promise<void> {
  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
    logging: false,
    onclone(doc) {
      const scroll = doc.querySelector('.gantt-scroll-y') as HTMLElement | null
      if (scroll) {
        scroll.style.overflow = 'visible'
        scroll.style.height = 'auto'
        scroll.style.maxHeight = 'none'
      }
      const board = doc.querySelector('.gantt-board') as HTMLElement | null
      if (board) {
        board.style.height = 'auto'
        board.style.maxHeight = 'none'
      }
    },
  })

  await new Promise<void>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('无法生成图片'))
          return
        }
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `gantt-studio-${new Date().toISOString().slice(0, 10)}.png`
        a.click()
        URL.revokeObjectURL(a.href)
        resolve()
      },
      'image/png',
      1,
    )
  })
}
