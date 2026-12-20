"""Live phishing threat-feed sync (OpenPhish & URLhaus).

Uses a 10-second timeout, extracts clean domains and normalized URLs,
deduplicates, and bulk-inserts into SQLite `blocklist_domains`.
Offline environments, timeouts, or rate limits fail gracefully without crashing.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Dict, List, Tuple
from urllib.parse import urlparse

import httpx

from database import (
    bulk_insert_blocklist,
    get_blocklist_counts_by_source,
    get_stats,
    init_db,
)

FEED_SOURCES = [
    ("openphish", "https://openphish.com/feed.txt", "phishing"),
    ("urlhaus", "https://urlhaus.abuse.ch/downloads/text_recent/", "malware_phishing"),
]

REQUEST_TIMEOUT_SECONDS = 10.0
MAX_LINES_PER_FEED = 15000


def _extract_entries(
    text: str, source: str, category: str
) -> Tuple[List[Tuple[str, str, str]], int]:
    """Extract deduplicated (domain_or_url, source, category) entries from a feed."""
    seen = set()
    entries: List[Tuple[str, str, str]] = []
    parsed_urls = 0

    for idx, line in enumerate(text.splitlines()):
        if idx >= MAX_LINES_PER_FEED:
            break
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue

        candidate_url = (
            stripped
            if stripped.startswith(("http://", "https://"))
            else f"http://{stripped}"
        )
        try:
            parsed = urlparse(candidate_url)
            host = (parsed.hostname or "").lower().rstrip(".")
        except ValueError:
            continue

        if not host or "." not in host or len(host) > 253:
            continue

        parsed_urls += 1

        # Insert clean host domain
        if host not in seen:
            seen.add(host)
            entries.append((host, source, category))

        # Also store normalized full URL (without trailing slash) for exact path matches
        norm_url = f"{parsed.scheme.lower()}://{host}{parsed.path.rstrip('/')}".lower()
        if len(norm_url) <= 450 and parsed.path and parsed.path != "/" and norm_url not in seen:
            seen.add(norm_url)
            entries.append((norm_url, source, category))

    return entries, parsed_urls


def sync_threat_feeds() -> Dict:
    """Fetch OpenPhish & URLhaus feeds and bulk-insert into `blocklist_domains`."""
    init_db()
    results = []
    total_inserted = 0

    with httpx.Client(
        timeout=REQUEST_TIMEOUT_SECONDS,
        follow_redirects=True,
        headers={"User-Agent": "KavachAI-ThreatFeed/0.4"},
    ) as client:
        for source_name, url, category in FEED_SOURCES:
            try:
                response = client.get(url)
                if response.status_code != 200:
                    results.append(
                        {
                            "source": source_name,
                            "status": "skipped",
                            "urls_parsed": 0,
                            "entries_extracted": 0,
                            "newly_added": 0,
                            "reason": f"HTTP {response.status_code}",
                        }
                    )
                    continue

                entries, parsed_urls = _extract_entries(
                    response.text, source=source_name, category=category
                )
                newly_added = bulk_insert_blocklist(entries)
                total_inserted += newly_added
                results.append(
                    {
                        "source": source_name,
                        "status": "ok",
                        "urls_parsed": parsed_urls,
                        "entries_extracted": len(entries),
                        "newly_added": newly_added,
                        "reason": None,
                    }
                )
            except Exception as exc:
                results.append(
                    {
                        "source": source_name,
                        "status": "offline_or_failed",
                        "urls_parsed": 0,
                        "entries_extracted": 0,
                        "newly_added": 0,
                        "reason": f"{type(exc).__name__}: {exc}",
                    }
                )

    stats = get_stats()
    any_ok = any(r["status"] == "ok" for r in results)
    return {
        "status": "ok" if any_ok else "degraded",
        "newly_added": total_inserted,
        "domains_synced": total_inserted,
        "total_blocklist_domains": stats["blocklist_domains"],
        "blocklist_by_source": get_blocklist_counts_by_source(),
        "sources": results,
        "synced_at": datetime.now(timezone.utc).isoformat(),
    }


if __name__ == "__main__":
    import json

    print(json.dumps(sync_threat_feeds(), indent=2))
