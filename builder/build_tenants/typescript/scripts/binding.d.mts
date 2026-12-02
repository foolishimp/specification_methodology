// The types of scripts/binding.mjs, for the tests that read the binding through it (D276).

/** The cut a method release's URI names, or undefined where it is not of the form `stdo://releases/<cut>/`. */
export declare const cutOf: (uri: string) => string | undefined
/** The binding of a package manifest, read as data, with each form filled in from the method release's identity. */
export declare function bindingOf(manifest: unknown): unknown
/** The binding of the tenant at the folder `tenant`, from its package manifest. */
export declare const bindingAt: (tenant: string) => unknown
