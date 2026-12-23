// Files are too big for normal saving, so they go in the phone's own file store (IndexedDB).
// pdfs: your study PDFs. added: what you add to a prompt with the plus.
function run(name, mode, work) {
  return new Promise((done, fail) => {
    const open = indexedDB.open('chela-files', 2)
    open.onupgradeneeded = () => {
      const db = open.result
      for (const box of ['pdfs', 'added'])
        if (!db.objectStoreNames.contains(box)) db.createObjectStore(box, { keyPath: 'id' })
    }
    open.onerror = () => fail(open.error)
    open.onsuccess = () => {
      const db = open.result
      const job = db.transaction(name, mode)
      const request = work(job.objectStore(name))
      job.oncomplete = () => {
        db.close()
        done(request?.result)
      }
      job.onabort = job.onerror = () => {
        db.close()
        fail(job.error)
      }
    }
  })
}

export const listPdfs = () => run('pdfs', 'readonly', (box) => box.getAll())
export const addPdf = (file) =>
  run('pdfs', 'readwrite', (box) =>
    box.put({ id: crypto.randomUUID(), name: file.name, size: file.size, file }),
  )
export const removePdf = (id) => run('pdfs', 'readwrite', (box) => box.delete(id))

export const keepFile = (id, file) =>
  run('added', 'readwrite', (box) => box.put({ id, at: Date.now(), file }))
export const readFile = (id) => run('added', 'readonly', (box) => box.get(id)).then((found) => found?.file)

// Takes out files that no prompt uses any more. Only after a day, so "Undo" always works.
const DAY = 24 * 3600e3
export const sweepFiles = (used, now = Date.now()) =>
  run('added', 'readwrite', (box) => {
    box.openCursor().onsuccess = ({ target: { result: at } }) => {
      if (!at) return
      if (!used.has(at.value.id) && now - at.value.at > DAY) at.delete()
      at.continue()
    }
  })
