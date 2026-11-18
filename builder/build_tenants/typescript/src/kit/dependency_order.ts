/**
 * Dependency order: items and the things they need and produce form a graph.
 * The ready items are the open ones whose producers are all closed, and the
 * first ready item in declared order is taken.
 *
 * @carries C7
 */

export interface Dependencies<V> {
  readonly needs: (item: V) => readonly string[]
  readonly produces: (item: V) => readonly string[]
}

function producers<V>(items: readonly V[], deps: Dependencies<V>): Map<string, V[]> {
  const index = new Map<string, V[]>()
  for (const item of items) {
    for (const thing of deps.produces(item)) {
      const list = index.get(thing)
      if (list === undefined) index.set(thing, [item])
      else list.push(item)
    }
  }
  return index
}

/**
 * The first item, in declared order, that is open and whose every need is
 * either produced by no other item here or produced only by closed items.
 */
export function firstReady<V>(
  items: readonly V[],
  deps: Dependencies<V>,
  isOpen: (item: V) => boolean,
  isClosed: (item: V) => boolean
): V | undefined {
  const index = producers(items, deps)
  for (const item of items) {
    if (!isOpen(item)) continue
    const ready = deps.needs(item).every((thing) =>
      (index.get(thing) ?? []).every((producer) => producer === item || isClosed(producer))
    )
    if (ready) return item
  }
  return undefined
}

/** The items that lie on a cycle of needs, each once, in the order first met. */
export function onCycles<V>(items: readonly V[], deps: Dependencies<V>): readonly V[] {
  const index = producers(items, deps)
  const state = new Map<V, "following" | "done">()
  const found = new Set<V>()
  const follow = (item: V): void => {
    const now = state.get(item)
    if (now === "done") return
    if (now === "following") {
      found.add(item)
      return
    }
    state.set(item, "following")
    for (const thing of deps.needs(item)) for (const producer of index.get(thing) ?? []) follow(producer)
    state.set(item, "done")
  }
  for (const item of items) follow(item)
  return [...found]
}
