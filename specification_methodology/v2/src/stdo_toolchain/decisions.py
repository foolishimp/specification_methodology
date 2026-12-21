"""Pure selections. Callers supply already observed facts and handle absence."""
from collections.abc import Collection
from typing import TypeVar

T = TypeVar("T")


def sole(values: Collection[T]) -> T | None:
    """Return the sole member. The caller chooses whether repetitions count."""
    return next(iter(values)) if len(values) == 1 else None


def first_match(*rules: tuple[bool, T], otherwise: T) -> T:
    """Priority order matters. A rule's value can be false or empty."""
    for applies, result in rules:
        if applies:
            return result
    return otherwise
