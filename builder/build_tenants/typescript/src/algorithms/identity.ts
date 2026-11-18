/**
 * `identity`: the content identity of an asset, read from the identities git
 * gives of the workspace's files and folders (C1). Files git ignores are no
 * part of them; no content is read or kept.
 *
 * @uses C1
 * @is REQ-ALG-001
 */
import type { IdentityMap } from "../kit/content_addressing.js"
import type { Node } from "../graph/terms.js"

/** The asset's identity: that of the file or folder at its place, or undefined when nothing is there. */
export function identity(asset: Node, tree: IdentityMap): string | undefined {
  return tree.get(asset.place)
}
