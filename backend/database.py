"""SQLite persistence layer for KavachAI (scan logs, threat reports, blocklist)."""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Tuple
from urllib.parse import urlparse

from seed_threats import INDIAN_SEED_THREATS

DB_PATH = Path(__file__).resolve().parent / "kavach.db"


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def get_connection():
    conn = sqlite3.connect(str(DB_PATH), timeout=15.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA foreign_keys=ON;")
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _migrate_blocklist_table_if_needed(conn: sqlite3.Connection) -> None:
    """Upgrade legacy blocklist_domains schema to (id, domain_or_url, source, category, added_at)."""
    info = conn.execute("PRAGMA table_info(blocklist_domains)").fetchall()
    if not info:
        return
    cols = {row["name"] for row in info}
    required = {"id", "domain_or_url", "source", "category", "added_at"}
    if required.issubset(cols):
        return

    # Migrate any existing rows cleanly before replacing table
    existing_rows: List[Tuple[str, str, str, str]] = []
    if "domain" in cols:
        old = conn.execute("SELECT domain, source, synced_at FROM blocklist_domains").fetchall()
        for row in old:
            existing_rows.append(
                (str(row["domain"]).lower().strip(), str(row["source"]), "phishing", str(row["synced_at"]))
            )

    conn.execute("DROP TABLE blocklist_domains")
    conn.execute(
        """
        CREATE TABLE blocklist_domains (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            domain_or_url TEXT NOT NULL UNIQUE,
            source TEXT NOT NULL CHECK (source IN ('indian_seed', 'openphish', 'urlhaus', 'community')),
            category TEXT NOT NULL DEFAULT 'phishing',
            added_at TEXT NOT NULL
        )
        """
    )
    if existing_rows:
        conn.executemany(
            """
            INSERT OR IGNORE INTO blocklist_domains (domain_or_url, source, category, added_at)
            VALUES (?, ?, ?, ?)
            """,
            existing_rows,
        )


def init_db() -> None:
    """Create SQLite schema if missing and load built-in Indian scam seeds."""
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS scan_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scan_type TEXT NOT NULL CHECK (scan_type IN ('url', 'message', 'upi')),
                input_value TEXT NOT NULL,
                risk_score INTEGER NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
                risk_level TEXT NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High')),
                engine_used TEXT NOT NULL,
                flags_json TEXT NOT NULL DEFAULT '[]',
                language TEXT NOT NULL DEFAULT 'EN',
                created_at TEXT NOT NULL
            );

            CREATE INDEX IF NOT EXISTS idx_scan_logs_created_at
                ON scan_logs (created_at DESC);

            CREATE TABLE IF NOT EXISTS threat_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                indicator_type TEXT NOT NULL CHECK (indicator_type IN ('url', 'upi', 'phone', 'domain')),
                indicator_value TEXT NOT NULL,
                category TEXT NOT NULL CHECK (category IN ('phishing', 'kyc_scam', 'digital_arrest', 'fake_qr')),
                notes TEXT NOT NULL DEFAULT '',
                report_count INTEGER NOT NULL DEFAULT 1,
                last_reported_at TEXT NOT NULL,
                UNIQUE (indicator_type, indicator_value)
            );

            CREATE INDEX IF NOT EXISTS idx_threat_reports_value
                ON threat_reports (indicator_value);

            CREATE INDEX IF NOT EXISTS idx_threat_reports_last_reported
                ON threat_reports (last_reported_at DESC);
            """
        )

        _migrate_blocklist_table_if_needed(conn)

        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS blocklist_domains (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                domain_or_url TEXT NOT NULL UNIQUE,
                source TEXT NOT NULL CHECK (source IN ('indian_seed', 'openphish', 'urlhaus', 'community')),
                category TEXT NOT NULL DEFAULT 'phishing',
                added_at TEXT NOT NULL
            );

            CREATE INDEX IF NOT EXISTS idx_blocklist_domain_or_url
                ON blocklist_domains (domain_or_url);

            CREATE INDEX IF NOT EXISTS idx_blocklist_source
                ON blocklist_domains (source);
            """
        )

    seed_indian_threats()


def seed_indian_threats() -> int:
    """Idempotently populate the built-in Indian scam seed list."""
    now = _utc_now()
    rows = [
        (domain.strip().lower().rstrip("/."), "indian_seed", category, now)
        for domain, category in INDIAN_SEED_THREATS
    ]
    with get_connection() as conn:
        conn.executemany(
            """
            INSERT OR IGNORE INTO blocklist_domains (domain_or_url, source, category, added_at)
            VALUES (?, ?, ?, ?)
            """,
            rows,
        )
    return len(rows)


def log_scan(
    scan_type: str,
    input_value: str,
    risk_score: int,
    risk_level: str,
    engine_used: str,
    flags: List[str],
    language: str,
    created_at: Optional[str] = None,
) -> int:
    """Persist a completed scan into scan_logs and return its row id."""
    timestamp = created_at or _utc_now()
    truncated_input = input_value.strip()[:2000]
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO scan_logs (
                scan_type, input_value, risk_score, risk_level,
                engine_used, flags_json, language, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                scan_type,
                truncated_input,
                int(max(0, min(100, risk_score))),
                risk_level,
                engine_used,
                json.dumps(flags, ensure_ascii=False),
                language,
                timestamp,
            ),
        )
        return int(cursor.lastrowid)


def get_recent_scans(limit: int = 20) -> List[Dict[str, Any]]:
    safe_limit = max(1, min(100, int(limit)))
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, scan_type, input_value, risk_score, risk_level,
                   engine_used, flags_json, language, created_at
            FROM scan_logs
            ORDER BY id DESC
            LIMIT ?
            """,
            (safe_limit,),
        ).fetchall()

    results: List[Dict[str, Any]] = []
    for row in rows:
        try:
            flags = json.loads(row["flags_json"]) if row["flags_json"] else []
        except json.JSONDecodeError:
            flags = []
        results.append(
            {
                "id": row["id"],
                "scan_type": row["scan_type"],
                "input_value": row["input_value"],
                "risk_score": row["risk_score"],
                "risk_level": row["risk_level"],
                "engine_used": row["engine_used"],
                "flags": flags,
                "language": row["language"],
                "created_at": row["created_at"],
            }
        )
    return results


def normalize_indicator(indicator_type: str, raw_value: str) -> str:
    value = raw_value.strip().lower()
    if indicator_type == "domain":
        value = value.removeprefix("http://").removeprefix("https://")
        value = value.split("/", 1)[0].split("?", 1)[0].split(":", 1)[0].rstrip(".")
    elif indicator_type == "phone":
        digits = "".join(ch for ch in value if ch.isdigit())
        value = digits[-10:] if len(digits) >= 10 else digits
    elif indicator_type == "url":
        value = value.rstrip("/")
    return value[:500]


def upsert_threat_report(
    indicator_type: str,
    indicator_value: str,
    category: str,
    notes: str = "",
) -> Dict[str, Any]:
    """Insert a new community report (or increment count) and mirror domains/URLs into blocklist_domains."""
    normalized = normalize_indicator(indicator_type, indicator_value)
    if not normalized:
        raise ValueError("Indicator value cannot be empty after normalization.")
    clean_notes = (notes or "").strip()[:500]
    now = _utc_now()

    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO threat_reports (
                indicator_type, indicator_value, category, notes,
                report_count, last_reported_at
            ) VALUES (?, ?, ?, ?, 1, ?)
            ON CONFLICT(indicator_type, indicator_value) DO UPDATE SET
                report_count = report_count + 1,
                category = excluded.category,
                notes = CASE
                    WHEN excluded.notes != '' THEN excluded.notes
                    ELSE threat_reports.notes
                END,
                last_reported_at = excluded.last_reported_at
            """,
            (indicator_type, normalized, category, clean_notes, now),
        )
        row = conn.execute(
            """
            SELECT id, indicator_type, indicator_value, category,
                   notes, report_count, last_reported_at
            FROM threat_reports
            WHERE indicator_type = ? AND indicator_value = ?
            """,
            (indicator_type, normalized),
        ).fetchone()

        # Mirror community-reported URL/domain indicators into blocklist_domains
        if indicator_type in ("url", "domain"):
            conn.execute(
                """
                INSERT INTO blocklist_domains (domain_or_url, source, category, added_at)
                VALUES (?, 'community', ?, ?)
                ON CONFLICT(domain_or_url) DO UPDATE SET
                    added_at = excluded.added_at
                """,
                (normalized, category, now),
            )

    return dict(row)


def get_recent_reports(limit: int = 15) -> List[Dict[str, Any]]:
    safe_limit = max(1, min(100, int(limit)))
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, indicator_type, indicator_value, category,
                   notes, report_count, last_reported_at
            FROM threat_reports
            ORDER BY last_reported_at DESC, id DESC
            LIMIT ?
            """,
            (safe_limit,),
        ).fetchall()
    return [dict(row) for row in rows]


def lookup_threat_reports(candidates: Iterable[str]) -> List[Dict[str, Any]]:
    """Find matching rows in threat_reports for normalized candidate indicators."""
    cleaned = sorted({c.strip().lower().rstrip("/") for c in candidates if c and c.strip()})
    if not cleaned:
        return []

    placeholders = ",".join("?" for _ in cleaned)
    try:
        with get_connection() as conn:
            rows = conn.execute(
                f"""
                SELECT id, indicator_type, indicator_value, category,
                       notes, report_count, last_reported_at
                FROM threat_reports
                WHERE indicator_value IN ({placeholders})
                ORDER BY report_count DESC
                """,
                cleaned,
            ).fetchall()
        return [dict(row) for row in rows]
    except sqlite3.Error:
        return []


def _expand_domain_candidates(raw_url_or_host: str) -> List[str]:
    """Generate normalized URL, host, and parent-domain lookup candidates."""
    cleaned = (raw_url_or_host or "").strip().lower().rstrip("/")
    if not cleaned:
        return []

    candidates = {cleaned}
    parse_target = cleaned if "://" in cleaned else f"http://{cleaned}"
    try:
        parsed = urlparse(parse_target)
        host = (parsed.hostname or "").lower().rstrip(".")
    except ValueError:
        host = ""

    if host:
        candidates.add(host)
        if host.startswith("www."):
            candidates.add(host[4:])
        parts = host.split(".")
        for i in range(len(parts)):
            if len(parts) - i >= 2:
                candidates.add(".".join(parts[i:]))
        # Also include scheme-normalized URL without query string
        if parsed.path and parsed.path != "/":
            candidates.add(f"{parsed.scheme}://{host}{parsed.path.rstrip('/')}")
            candidates.add(f"{host}{parsed.path.rstrip('/')}")

    return sorted(c for c in candidates if c)


def lookup_blocklist_entry(raw_url_or_host: str) -> Optional[Dict[str, Any]]:
    """Check if a URL, host, or parent domain exists in blocklist_domains."""
    candidates = _expand_domain_candidates(raw_url_or_host)
    if not candidates:
        return None

    placeholders = ",".join("?" for _ in candidates)
    try:
        with get_connection() as conn:
            row = conn.execute(
                f"""
                SELECT domain_or_url, source, category, added_at
                FROM blocklist_domains
                WHERE domain_or_url IN ({placeholders})
                ORDER BY
                    CASE source
                        WHEN 'community' THEN 0
                        WHEN 'indian_seed' THEN 1
                        WHEN 'openphish' THEN 2
                        WHEN 'urlhaus' THEN 3
                        ELSE 4
                    END,
                    LENGTH(domain_or_url) DESC
                LIMIT 1
                """,
                candidates,
            ).fetchone()
        return dict(row) if row else None
    except sqlite3.Error:
        return None


def bulk_insert_blocklist(entries: Iterable[Tuple[str, str, str]]) -> int:
    """Bulk-insert (domain_or_url, source, category) rows into blocklist_domains.

    Uses INSERT OR IGNORE so existing community/indian_seed attribution is preserved
    and duplicate entries across runs are skipped cleanly.
    """
    now = _utc_now()
    deduped: Dict[str, Tuple[str, str, str, str]] = {}
    for domain_or_url, source, category in entries:
        key = domain_or_url.strip().lower().rstrip("/")
        if not key or "." not in key:
            continue
        if key not in deduped:
            deduped[key] = (key, source, category, now)

    if not deduped:
        return 0

    rows = list(deduped.values())
    with get_connection() as conn:
        before = conn.execute("SELECT COUNT(*) FROM blocklist_domains").fetchone()[0]
        conn.executemany(
            """
            INSERT OR IGNORE INTO blocklist_domains (domain_or_url, source, category, added_at)
            VALUES (?, ?, ?, ?)
            """,
            rows,
        )
        after = conn.execute("SELECT COUNT(*) FROM blocklist_domains").fetchone()[0]
    return int(after - before)


def get_blocklist_counts_by_source() -> Dict[str, int]:
    try:
        with get_connection() as conn:
            rows = conn.execute(
                """
                SELECT source, COUNT(*) AS cnt
                FROM blocklist_domains
                GROUP BY source
                """
            ).fetchall()
        return {row["source"]: int(row["cnt"]) for row in rows}
    except sqlite3.Error:
        return {}


def get_stats() -> Dict[str, Any]:
    """Return live aggregated metrics from SQLite."""
    with get_connection() as conn:
        scan_row = conn.execute(
            """
            SELECT
                COUNT(*) AS total_scans,
                COALESCE(SUM(CASE WHEN risk_level = 'High' THEN 1 ELSE 0 END), 0) AS high_risk_caught,
                COALESCE(SUM(CASE WHEN risk_level = 'Medium' THEN 1 ELSE 0 END), 0) AS medium_risk_caught
            FROM scan_logs
            """
        ).fetchone()
        report_row = conn.execute(
            """
            SELECT
                COUNT(*) AS unique_indicators,
                COALESCE(SUM(report_count), 0) AS community_reports
            FROM threat_reports
            """
        ).fetchone()
        feed_row = conn.execute(
            """
            SELECT
                COUNT(*) AS blocklist_domains,
                MAX(added_at) AS last_feed_sync
            FROM blocklist_domains
            """
        ).fetchone()
        source_rows = conn.execute(
            """
            SELECT source, COUNT(*) AS cnt
            FROM blocklist_domains
            GROUP BY source
            """
        ).fetchall()

    return {
        "total_scans": int(scan_row["total_scans"]),
        "high_risk_caught": int(scan_row["high_risk_caught"]),
        "medium_risk_caught": int(scan_row["medium_risk_caught"]),
        "community_reports": int(report_row["community_reports"]),
        "unique_indicators": int(report_row["unique_indicators"]),
        "blocklist_domains": int(feed_row["blocklist_domains"]),
        "blocklist_by_source": {row["source"]: int(row["cnt"]) for row in source_rows},
        "last_feed_sync": feed_row["last_feed_sync"],
    }
