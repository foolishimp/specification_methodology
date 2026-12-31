// Test-only projection. The full pre-extension graph is pinned in recovery.test.
export function importedGraph(d){
  return Object.values(d.nodes).filter(n=>!n.generated).map(n=>({...n,
    children:n.children.filter(p=>!d.nodes[p.ref].generated),links:n.links.filter(l=>!l.generated)}))
}
