// The types of scripts/binding.mjs, for the tests that read the binding through it (D276).

/** The cut a method release's URI names, or undefined where it is not of the form `stdo://releases/<cut>/`. */
export declare const cutOf: (uri: string) => string | undefined
/** The version of the method release a URI names: its cut without the cut's `v`; undefined where the URI names no cut. */
export declare const versionOf: (uri: string) => string | undefined
/** Whether the method release a URI names is a pre-release: its version carries a pre-release tag, such as `-rc.25` (D289). */
export declare const preRelease: (uri: string) => boolean
/** The binding of a package manifest, read as data, with each form filled in from the method release's identity. */
export declare function bindingOf(manifest: unknown): unknown
/** The binding of the tenant at the folder `tenant`, from its package manifest. */
export declare const bindingAt: (tenant: string) => unknown
