"""The reference fields of a Product Definition: one table of which strings name a place, and how.

A reference field is a path of the Product Definition whose value the schema types as a reference,
`$defs/referenceUri` (`*` any member of a list). Its role is decided by the schema's carrier that declares it, a
`$defs` member or the document (`#`), and the field's path in that carrier (`_ROLES`):

- `surface`: a field that declares a surface or a located page, which may name a page not yet written;
- `page`: a page or file of the Product, read from its root;
- `basis`: a place in the basis its carrier names, read there where the carrier's `basis` names the Product's
  basis (`reference_binding.BASIS_REFERENCE`);
- `none`: no place of the Product: the document's schema, and the method's repository.

The table is generated from the schema of the basis the store verified, read once in a command (`for_basis`);
without a verified basis, or where the basis holds no Product Definition schema, it is the table generated from
the method's source schema and shipped with the manager (`reference_fields_shipped`), which
`python -m stdo_toolchain.reference_fields <schema>` writes. A schema with a keyword or a reference this reader
does not follow is refused. No schema is read from a working tree or chosen by a selector.
"""

from __future__ import annotations

import functools
import json
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from . import page as _page
from .errors import StdoError

SURFACE, PAGE, BASIS, NONE = "surface", "page", "basis", "none"
ROLES = (SURFACE, PAGE, BASIS, NONE)
SCHEMA_MEMBER = "standards/schemas/product-definition.schema.json"
REFERENCE = "referenceUri"

# Each reference field's role by its carrier and its path there; any other reference field is a page of the Product.
_ROLES: dict[tuple[str, tuple[str, ...]], str] = {
    # the document's own schema, and the method's repository, name no place of the Product
    ("#", ("$schema",)): NONE,
    ("stdoBinding", ("source", "repository")): NONE,
    # an entrypoint, the bootstrap's entrypoint and an override's clauses resolve in the basis they name
    ("constitutionalEntrypoint", ("uri",)): BASIS,
    ("agentBootstrap", ("entrypoint",)): BASIS,
    ("localOverride", ("overrides", "*")): BASIS,
    # the fields that declare a surface or a located page (`reference_binding.definition_surfaces`)
    ("#", ("ticketing", "goals")): SURFACE,
    ("#", ("what", "intent")): SURFACE,
    ("#", ("what", "product")): SURFACE,
    ("#", ("what", "specification", "*")): SURFACE,
    ("#", ("what", "dependencies", "*")): SURFACE,
    ("#", ("how", "common", "*")): SURFACE,
    ("buildTenant", ("design", "*")): SURFACE,
    ("buildTenant", ("implementation", "*")): SURFACE,
    ("buildTenant", ("fixtures", "*")): SURFACE,
    ("referenceFrameBasis", ("uri",)): SURFACE,
    ("agentBootstrap", ("targets", "*")): SURFACE,
    ("compositionEdge", ("contracts", "*")): SURFACE,
}

# keywords that would type a value this reader does not walk to: a schema using one is refused
_NOT_FOLLOWED = ("patternProperties", "prefixItems", "if", "then", "else", "not", "dependentSchemas",
                 "$dynamicRef", "$recursiveRef")
_SCHEMA_VALUED = ("additionalProperties", "additionalItems", "unevaluatedProperties", "unevaluatedItems")


@dataclass(frozen=True)
class Field:
    """One reference field: its path from the document, its carrier and its path there, and its role."""

    path: tuple[str, ...]
    carrier: str
    local: tuple[str, ...]
    role: str


def fields(schema: Any) -> tuple[Field, ...]:
    """Every reference field of a Product Definition schema, sorted by path; ValueError where the schema uses a
    keyword or a reference this reader does not follow, or is no schema object."""
    if not isinstance(schema, dict):
        raise ValueError("the schema is no JSON object")
    defs = schema.get("$defs") or {}
    found: dict[tuple[str, ...], Field] = {}

    def walk(node: Any, path: tuple[str, ...], carrier: str, local: tuple[str, ...], seen: tuple[str, ...]) -> None:
        if not isinstance(node, dict):
            return
        where = "/".join(path) or "the document"
        for key in _NOT_FOLLOWED:
            if key in node:
                raise ValueError(f"`{key}` at {where}, which the reference reader does not follow")
        for key in _SCHEMA_VALUED:
            if isinstance(node.get(key), dict):
                raise ValueError(f"a schema as `{key}` at {where}, which the reference reader does not follow")
        ref = node.get("$ref")
        if ref is not None:
            if not isinstance(ref, str) or not ref.startswith("#/$defs/") or ref[len("#/$defs/"):] not in defs:
                raise ValueError(f"the reference {ref!r} at {where}, which the reference reader does not follow")
            name = ref[len("#/$defs/"):]
            if name == REFERENCE:
                role = _ROLES.get((carrier, local), PAGE)
                found[path] = Field(path, carrier, local, role)
                return
            if name not in seen:
                target = defs[name]
                # a member that declares properties is the carrier of the fields below it
                own = isinstance(target, dict) and "properties" in target
                walk(target, path, name if own else carrier, () if own else local, seen + (name,))
        for key in ("allOf", "anyOf", "oneOf"):
            for part in node.get(key) or ():
                walk(part, path, carrier, local, seen)
        for key, part in (node.get("properties") or {}).items():
            walk(part, path + (key,), carrier, local + (key,), seen)
        if "items" in node:
            walk(node["items"], path + ("*",), carrier, local + ("*",), seen)

    walk(schema, (), "#", (), ())
    return tuple(found[path] for path in sorted(found))


class FieldRoles:
    """The table one command reads: each reference field's role, looked up by a JSON path of keys and list
    indexes, `*` matching any index."""

    def __init__(self, table: tuple[Field, ...]) -> None:
        self.fields = table
        self._by_length: dict[int, list[Field]] = {}
        for item in table:
            self._by_length.setdefault(len(item.path), []).append(item)

    def field(self, path: tuple[Any, ...]) -> Field | None:
        for item in self._by_length.get(len(path), ()):
            if all(isinstance(key, int) if part == "*" else key == part for key, part in zip(path, item.path)):
                return item
        return None

    def role(self, path: tuple[Any, ...]) -> str | None:
        """The role of the field at `path`, or None where no reference field is there: data."""
        item = self.field(path)
        return item.role if item is not None else None

    def locates(self, path: tuple[Any, ...]) -> bool:
        """Whether the field may locate a page of the Product, from its root."""
        return self.role(path) in (SURFACE, PAGE)

    def declares(self, path: tuple[Any, ...]) -> bool:
        """Whether the field declares a surface or a located page, which may name a page not yet written."""
        return self.role(path) == SURFACE

    def carrier(self, path: tuple[Any, ...]) -> tuple[Any, ...] | None:
        """The path of the object that carries the field, as its schema declares it, or None for no field."""
        item = self.field(path)
        return path[: len(path) - len(item.local)] if item is not None else None


@functools.lru_cache(maxsize=None)
def _shipped() -> FieldRoles:
    from .reference_fields_shipped import FIELDS
    return FieldRoles(tuple(Field(path, carrier, local, role) for path, carrier, local, role in FIELDS))


@functools.lru_cache(maxsize=8)
def _from_text(text: str) -> FieldRoles:
    return FieldRoles(fields(json.loads(text)))


def shipped() -> FieldRoles:
    """The table generated from the method's source schema, shipped with the manager."""
    return _shipped()


def for_basis(basis_root: Path | None) -> FieldRoles:
    """The table for a command: generated from the schema of the basis the store verified, read once in the
    command (`page.read`), or, without a verified basis or where it holds no schema, the shipped table."""
    if basis_root is None:
        return _shipped()
    schema = basis_root / SCHEMA_MEMBER
    read = _page.read(schema)
    if isinstance(read, _page.NotAPage) and read.why == _page.ABSENT:
        return _shipped()
    if not isinstance(read, _page.Page):
        raise StdoError(f"the basis's Product Definition schema cannot be read: {schema}")
    try:
        return _from_text(read.text)
    except ValueError as exc:
        raise StdoError(f"the basis's Product Definition schema is not one the reference reader reads: {schema}: "
                        f"{exc}") from exc


def module_text(table: tuple[Field, ...]) -> str:
    """The shipped module's text for a table, as the generator writes it."""
    rows = "".join(f"    ({item.path!r}, {item.carrier!r}, {item.local!r}, {item.role!r}),\n" for item in table)
    return (
        '"""The reference fields of a Product Definition, generated by `python -m stdo_toolchain.reference_fields\n'
        "<schema>` from the method's source schema (the STDO 3 source project's\n"
        "build_tenants/common/standards/schemas/product-definition.schema.json); not edited by hand. Each row is a\n"
        "field's path, its carrier, its path there and its role (`reference_fields`). The table a command reads\n"
        'where it reads no verified basis (`reference_fields.for_basis`)."""\n\n'
        f"FIELDS = (\n{rows})\n"
    )


def main(argv: list[str] | None = None) -> None:
    arguments = sys.argv[1:] if argv is None else argv
    if len(arguments) != 1:
        raise SystemExit("usage: python -m stdo_toolchain.reference_fields <product-definition.schema.json>")
    sys.stdout.write(module_text(fields(json.loads(Path(arguments[0]).read_text(encoding="utf-8")))))


if __name__ == "__main__":
    main()
