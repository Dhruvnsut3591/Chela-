// PDFs are too big for normal saving, so they go in the phone's own file store (IndexedDB).
function run(mode, work) {
  return new Promise((done, fail) => {
    const open = indexedDB.open('chela-files', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('pdfs', { keyPath: 'id' })
    open.onerror = () => fail(open.error)
    open.onsuccess = () => {
      const db = open.result
      const job = db.transaction('pdfs', mode)
      const request = work(job.objectStore('pdfs'))
      job.oncomplete = () => {
        db.close()
        done(request.result)
      }
      job.onabort = job.onerror = () => {
        db.close()
        fail(job.error)
      }
    }
  })
}

export const listPdfs = () => run('readonly', (box) => box.getAll())
export const addPdf = (file) =>
  run('readwrite', (box) => box.put({ id: crypto.randomUUID(), name: file.name, size: file.size, file }))
export const removePdf = (id) => run('readwrite', (box) => box.delete(id))
