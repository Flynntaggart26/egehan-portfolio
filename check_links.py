"""Check local links and assets before publishing the portfolio."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class LinkChecker(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.page = page
        self.errors = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in ("href", "src") or not value:
                continue
            url = urlsplit(value)
            if url.scheme or url.netloc or not url.path:
                continue
            target = self.page.parent / unquote(url.path)
            if not target.is_file():
                self.errors.append(f"{self.page.name}: missing {value}")


if __name__ == "__main__":
    errors = []
    for page in Path(__file__).parent.glob("*.html"):
        checker = LinkChecker(page)
        checker.feed(page.read_text(encoding="utf-8-sig"))
        errors.extend(checker.errors)
    if errors:
        raise SystemExit("\n".join(errors))
    print("Local portfolio links passed.")
