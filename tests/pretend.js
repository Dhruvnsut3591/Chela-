// A pretend online copy. It does the same as sync_saved in database/saved.sql.
export function makeServer() {
  const rows = new Map()
  let top = 0
  return {
    rows,
    sync({ since, things }) {
      const wrote = new Set()
      const refused = new Set()
      for (const { name, data, at, base } of things) {
        const old = rows.get(name)
        if (old && old.seq !== base) refused.add(name)
        else {
          rows.set(name, { name, data, at: Math.min(at ?? Infinity, Date.now()), seq: ++top })
          wrote.add(name)
        }
      }
      const news = [...rows.values()]
        .filter((r) => r.seq > since || refused.has(r.name))
        .sort((a, b) => a.seq - b.seq)
        .map((r) => ({ ...r, mine: wrote.has(r.name), data: wrote.has(r.name) ? null : r.data }))
      return structuredClone({ top, rows: news })
    },
    wipe() {
      rows.clear()
      top = 0
    },
  }
}
