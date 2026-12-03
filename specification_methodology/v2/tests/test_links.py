"""The links the check reads, by the CommonMark parser it reads every page with.

The cases follow the Links, Link reference definitions and Images sections of the CommonMark
specification: each is written here from the rule it tests, in the spirit of the specification's
own examples, and not copied from it, since the test runs without a network. Each gives the
Markdown and the links CommonMark reads in it, as (text, destination, title), in the order
they open; an image is marked with a leading `!` on its text. They held for the hand-written
reader the parser replaced, and hold for the parser unchanged.
"""

from __future__ import annotations

import unittest

from stdo_toolchain import commonmark

# (markdown, [(text, destination, title)])
INLINE = [
    # a destination and a title in each of the three quote forms
    ('[link](/uri "title")', [("link", "/uri", "title")]),
    ("[link](/uri 'title')", [("link", "/uri", "title")]),
    ("[link](/uri (title))", [("link", "/uri", "title")]),
    ("[link](/uri)", [("link", "/uri", None)]),
    # an empty destination, bare or in angle brackets
    ("[link]()", [("link", "", None)]),
    ("[link](<>)", [("link", "", None)]),
    ("[](./target.md)", [("", "./target.md", None)]),
    # a space in a destination only inside angle brackets; no line ending in either
    ("[link](/my uri)", []),
    ("[link](</my uri>)", [("link", "/my uri", None)]),
    ("[link](foo\nbar)", []),
    ("[link](<foo\nbar>)", []),
    # a closing parenthesis inside angle brackets; an unescaped `<` or `>` inside them is no link
    ("[a](<b)c>)", [("a", "b)c", None)]),
    ("[a](<b>c>)", []),
    # balanced parentheses in a bare destination, or escaped ones
    ("[link](foo(and(bar)))", [("link", "foo(and(bar))", None)]),
    ("[link](foo(and(bar))", []),
    ("[link](foo\\(and\\(bar\\))", [("link", "foo(and(bar)", None)]),
    ("[link](<foo(and(bar)>)", [("link", "foo(and(bar)", None)]),
    ("[link](\\(foo\\))", [("link", "(foo)", None)]),
    # escapes and entities are decoded; percent-encoding is kept
    ("[link](foo\\)\\:)", [("link", "foo):", None)]),
    ("[link](foo%20b&auml;)", [("link", "foo%20bä", None)]),
    ('[link](/url "title \\"&quot;")', [("link", "/url", 'title ""')]),
    # a fragment alone, and a quoted word that is a destination, not a title
    ("[link](#fragment)", [("link", "#fragment", None)]),
    ('[link]("title")', [("link", '"title"', None)]),
    # a title that does not close, or text after it, makes no link
    ('[link](/url "title "and" title")', []),
    ("[link](/url 'title)", []),
    # white space around the destination and title, one line ending among it
    ("[link](   /uri\n  \"title\"  )", [("link", "/uri", "title")]),
    ("[link] (/uri)", []),
    # brackets in the text: balanced or escaped
    ("[link [foo [bar]]](/uri)", [("link [foo [bar]]", "/uri", None)]),
    ("[link] bar](/uri)", []),
    ("[link [bar](/uri)", [("bar", "/uri", None)]),
    ("[link \\[bar](/uri)", [("link \\[bar", "/uri", None)]),
    ("[Owner [draft]](#absent)", [("Owner [draft]", "#absent", None)]),
    # a link holds no link: the inner one stands, the outer is text
    ("[foo [bar](/uri)](/uri)", [("bar", "/uri", None)]),
    ("[foo *[bar [baz](/uri)](/uri)*](/uri)", [("baz", "/uri", None)]),
    # an image may hold a link in its text, and stands itself
    ("![[[foo](uri1)](uri2)](uri3)", [("![[foo](uri1)](uri2)", "uri3", None), ("foo", "uri1", None)]),
    ("![foo](/url \"title\")", [("!foo", "/url", "title")]),
    # emphasis marks do not stop the brackets
    ("*[foo*](/uri)", [("foo*", "/uri", None)]),
    ("[foo *bar](baz*)", [("foo *bar", "baz*", None)]),
    # a raw HTML tag, an autolink and a code span bind more tightly than the brackets
    ('[foo <bar attr="](baz)">', []),
    ("[foo<http://example.com/?search=](uri)>", []),
    ("[foo`](/uri)`", []),
    ("[`code`](/uri)", [("`code`", "/uri", None)]),
    # a paragraph ends at a blank line, so the text holds none
    ("[foo\n\nbar](/uri)", []),
    ("[foo\nbar](/uri)", [("foo\nbar", "/uri", None)]),
]

REFERENCE = [
    ('[foo][bar]\n\n[bar]: /url "title"', [("foo", "/url", "title")]),
    ("[link [foo [bar]]][ref]\n\n[ref]: /uri", [("link [foo [bar]]", "/uri", None)]),
    ("[link \\[bar][ref]\n\n[ref]: /uri", [("link \\[bar", "/uri", None)]),
    # labels match by Unicode case fold, white space collapsed
    ("[Foo][BaR]\n\n[bar]: /url", [("Foo", "/url", None)]),
    ("[ẞ]\n\n[SS]: /url", [("ẞ", "/url", None)]),
    ("[Foo\n  bar]: /url\n\n[Baz][Foo bar]", [("Baz", "/url", None)]),
    # a space between the text and the label leaves the second a shortcut reference
    ("[foo] [bar]\n\n[bar]: /url", [("bar", "/url", None)]),
    # the first definition wins
    ("[foo]: /url1\n\n[foo]: /url2\n\n[bar][foo]", [("bar", "/url1", None)]),
    # a full reference to an undefined label is no link, nor its text a shortcut
    ("[foo][bar]\n\n[foo]: /url", []),
    # collapsed and shortcut references
    ("[foo][]\n\n[foo]: /url", [("foo", "/url", None)]),
    ("[foo]\n\n[foo]: /url", [("foo", "/url", None)]),
    ("[*foo* bar]\n\n[*foo* bar]: /url", [("*foo* bar", "/url", None)]),
    ("[foo]", []),
    # a label holds no unescaped bracket
    ("[foo][ref[]\n\n[ref[]: /uri", []),
    ("[foo][ref\\[]\n\n[ref\\[]: /uri", [("foo", "/uri", None)]),
    # an image by reference
    ("![foo][bar]\n\n[bar]: /url", [("!foo", "/url", None)]),
]

DEFINITIONS = [
    # (markdown, [(label, destination, title)])
    ('[foo]: /url "title"', [("foo", "/url", "title")]),
    ("   [foo]: \n      /url  \n           'the title'  ", [("foo", "/url", "the title")]),
    ("[foo]: <bar>(baz)", []),
    ("[foo]:\n/url", [("foo", "/url", None)]),
    ("[foo]:", []),
    ("[foo]: <>", [("foo", "", None)]),
    ("[foo]: </my url>", [("foo", "/my url", None)]),
    ("[foo]: /url\\bar\\*baz \"foo\\\"bar\\baz\"", [("foo", "/url\\bar*baz", 'foo"bar\\baz')]),
    ('[foo]: /url "title" ok', []),
    # four spaces make code; a definition does not interrupt a paragraph
    ("Foo\n[bar]: /baz", []),
    ("# Heading\n[bar]: /baz", [("bar", "/baz", None)]),
    ("[foo]: /foo-url \"foo\"\n[bar]: /bar-url\n  \"bar\"", [("foo", "/foo-url", "foo"), ("bar", "/bar-url", "bar")]),
]


def found(markdown: str, form: str | None = None) -> list[tuple]:
    shown = []
    for link in commonmark.parse(markdown).links:
        if form is not None and link.form != form:
            continue
        if form is None and link.form == "definition":
            continue
        label = markdown[link.text[0] : link.text[1]]
        shown.append((("!" if link.image else "") + label, link.destination, link.title))
    return shown


class CommonMarkLinks(unittest.TestCase):
    def test_inline_links(self) -> None:
        for markdown, expected in INLINE:
            with self.subTest(markdown=markdown):
                self.assertEqual(found(markdown), expected)

    def test_reference_links(self) -> None:
        for markdown, expected in REFERENCE:
            with self.subTest(markdown=markdown):
                self.assertEqual(found(markdown), expected)

    def test_link_reference_definitions(self) -> None:
        for markdown, expected in DEFINITIONS:
            with self.subTest(markdown=markdown):
                self.assertEqual(found(markdown, "definition"), expected)

    def test_spans_name_the_text_as_written(self) -> None:
        markdown = "See [a [b]](<c d.md#e> 'f') and [g][h].\n\n[h]: i.md#j\n"
        inline, reference, definition = commonmark.parse(markdown).links
        self.assertEqual(markdown[inline.span[0] : inline.span[1]], "<c d.md#e>")
        self.assertEqual(markdown[inline.text[0] : inline.text[1]], "a [b]")
        self.assertTrue(inline.bracketed)
        self.assertIsNone(reference.span)
        self.assertEqual((reference.destination, definition.destination), ("i.md#j", "i.md#j"))
        self.assertEqual(markdown[definition.span[0] : definition.span[1]], "i.md#j")

    def test_text_written_as_a_link_that_is_none(self) -> None:
        from stdo_toolchain.reference_binding import _WRITTEN_AS_LINK, _visible
        from stdo_toolchain.commonmark import blanked

        markdown = "See [the fees](fee rules.md#bands), [x](<fee rules.md#bands>) and (aside).\n"
        read = commonmark.parse(markdown).links
        self.assertEqual([link.destination for link in read], ["fee rules.md#bands"])
        written = _WRITTEN_AS_LINK.finditer(blanked(_visible(markdown), [(link.start, link.end) for link in read]))
        self.assertEqual([(item["text"], item["written"]) for item in written], [("the fees", "fee rules.md#bands")])

    def test_plain_text_reads_each_link_as_its_text(self) -> None:
        self.assertEqual(commonmark.plain("The [Owner [draft]](#x) and ![logo](l.png) of [A](<b c>)"),
                         "The Owner [draft] and logo of A")


if __name__ == "__main__":
    unittest.main()
