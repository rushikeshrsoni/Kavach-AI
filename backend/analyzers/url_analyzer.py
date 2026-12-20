from .localization import localize_url_flag, localize_items
"""Real heuristic URL phishing & Indian FinTech lookalike analyzer."""

import ipaddress
import re
from typing import Dict, List
from urllib.parse import urlparse

from database import lookup_blocklist_entry, lookup_threat_reports
from .localization import clamp_score, get_actions, normalize_language, score_to_level

SUSPICIOUS_TLDS = {
    "xyz", "top", "click", "tk", "ml", "ga", "cf", "gq", "shop", "buzz",
    "icu", "vip", "loan", "win", "work", "info", "live", "online", "site",
    "club", "monster", "rest", "surf", "support", "cfd", "sbs",
}

URL_SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "rb.gy",
    "cutt.ly", "shorturl.at", "tiny.cc", "rebrand.ly", "bl.ink", "lnkd.in",
}

# Brand keyword -> official domain suffixes (lowercase)
INDIAN_BRANDS: Dict[str, List[str]] = {
    "sbi": ["sbi.co.in", "onlinesbi.sbi", "onlinesbi.com", "sbicard.com", "yonosbi.com"],
    "hdfc": ["hdfcbank.com", "hdfcbank.net", "hdfc.com", "hdfcergo.com"],
    "icici": ["icicibank.com", "icicidirect.com", "icicilombard.com"],
    "axis": ["axisbank.com", "axisdirect.in", "axismf.com"],
    "kotak": ["kotak.com", "kotaksecurities.com"],
    "pnb": ["pnbindia.in", "netpnb.com"],
    "bob": ["bankofbaroda.in"],
    "canara": ["canarabank.com"],
    "paytm": ["paytm.com", "paytmbank.com"],
    "phonepe": ["phonepe.com"],
    "gpay": ["pay.google.com", "google.com"],
    "googlepay": ["pay.google.com", "google.com"],
    "npci": ["npci.org.in"],
    "bhim": ["bhimupi.org.in", "npci.org.in"],
    "uidai": ["uidai.gov.in"],
    "aadhaar": ["uidai.gov.in"],
    "incometax": ["incometax.gov.in", "incometaxindia.gov.in"],
    "epfo": ["epfindia.gov.in"],
    "rbi": ["rbi.org.in"],
    "yono": ["onlinesbi.sbi", "sbi.co.in", "yonosbi.com"],
}

PHISHING_KEYWORDS = [
    "kyc", "verify", "verification", "update-pan", "pan-update", "panupdate",
    "login", "signin", "sign-in", "refund", "reward", "cashback", "prize",
    "netbanking", "secure", "account-block", "unblock", "suspend", "claim",
    "otp", "upi-pin", "pin-reset", "electricity", "bill-pay", "challan",
    "customs", "parcel", "apk", "download",
]

# Common character substitutions used in typosquatting
CONFUSABLE_MAP = str.maketrans({
    "0": "o",
    "1": "l",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t",
})


def _normalize_input_url(raw_url: str) -> str:
    cleaned = raw_url.strip()
    if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", cleaned):
        return f"http://{cleaned}"
    return cleaned


def _matches_official_domain(host: str, official_domains: List[str]) -> bool:
    return any(host == dom or host.endswith(f".{dom}") for dom in official_domains)


def _is_ip_address(host: str) -> bool:
    try:
        ipaddress.ip_address(host.strip("[]"))
        return True
    except ValueError:
        return False


def _build_summary(level: str, host: str, flag_count: int, lang: str) -> str:
    summaries = {
        "High": {
            "EN": f"High phishing risk detected on '{host}' with {flag_count} suspicious indicator(s).",
            "HI": f"'{host}' पर उच्च फ़िशिंग जोखिम पाया गया ({flag_count} संदिग्ध संकेत)।",
            "MR": f"'{host}' वर उच्च फिशिंग धोका आढळला ({flag_count} संशयास्पद संकेत).",
        },
        "Medium": {
            "EN": f"Moderate risk on '{host}' — {flag_count} caution indicator(s) require verification.",
            "HI": f"'{host}' पर मध्यम जोखिम — {flag_count} सावधानी संकेतों की पुष्टि जरूरी है।",
            "MR": f"'{host}' वर मध्यम धोका — {flag_count} सावधगिरी संकेतांची पडताळणी आवश्यक आहे.",
        },
        "Low": {
            "EN": f"No major phishing indicators detected on '{host}' during heuristic inspection.",
            "HI": f"'{host}' की प्रारंभिक जांच में कोई बड़ा फ़िशिंग संकेत नहीं मिला।",
            "MR": f"'{host}' च्या प्राथमिक तपासणीत कोणताही मोठा फिशिंग संकेत आढळला नाही.",
        },
    }
    return summaries[level][lang]


def analyze_url(raw_url: str, language: str = "EN") -> Dict:
    lang = normalize_language(language)
    original = raw_url.strip()
    had_explicit_scheme = bool(re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", original))
    normalized = _normalize_input_url(original)

    parsed = urlparse(normalized)
    scheme = (parsed.scheme or "").lower()
    netloc = (parsed.netloc or "").lower()
    host = (parsed.hostname or "").lower().rstrip(".")
    path_and_query = f"{parsed.path or ''}?{parsed.query or ''}".lower()

    score = 0
    flags: List[str] = []
    checks_passed: List[str] = []

    if not host:
        return {
            "engine_used": "rules-only",
            "risk_score": 45,
            "risk_level": "Medium",
            "summary": "Could not parse a valid domain name from the supplied URL.",
            "flags": ["Invalid or malformed URL structure"],
            "checks_passed": [],
            "recommended_actions": get_actions("url", "Medium", lang),
            "details": {"original_url": original, "scheme": scheme, "host": ""},
        }

    # 0. Query SQLite `blocklist_domains` & `threat_reports` FIRST
    blocklist_hit = lookup_blocklist_entry(original) or lookup_blocklist_entry(host)
    if blocklist_hit:
        score = max(score, 94)
        flags.append(f"Matched known fraud database (source: {blocklist_hit['source']})")

    threat_matches = lookup_threat_reports([original, normalized, host])
    for match in threat_matches:
        count = int(match.get("report_count", 1))
        boost = min(55, 38 + (count - 1) * 6)
        score += boost
        flags.append(f"Matched local threat database (reported {count} times)")

    # 1. Scheme check (HTTPS vs HTTP)
    if scheme == "http":
        score += 18 if had_explicit_scheme else 12
        flags.append(
            "Unencrypted HTTP connection (no HTTPS/TLS protection)"
            if had_explicit_scheme
            else "No HTTPS scheme specified; unencrypted access is unsafe for banking"
        )
    elif scheme == "https":
        checks_passed.append("Uses HTTPS scheme")
    else:
        score += 20
        flags.append(f"Unusual URL scheme detected: '{scheme}://'")

    # 2. '@' credential/redirect obfuscation trick
    if "@" in netloc or "@" in original.split("?", 1)[0]:
        score += 32
        flags.append("Contains '@' redirect trick that hides the real destination host")

    # 3. Raw IP address host
    is_ip = _is_ip_address(host)
    if is_ip:
        score += 38
        flags.append(f"Uses raw IP address ({host}) instead of a registered domain")

    # 4. Punycode / IDN homograph indicator
    if "xn--" in host:
        score += 28
        flags.append("Uses punycode (xn--) domain encoding — possible visual homograph attack")

    # 5. Suspicious / free TLD check (skip for raw IP addresses)
    tld = host.rsplit(".", 1)[-1] if ("." in host and not is_ip) else ""
    if tld in SUSPICIOUS_TLDS:
        score += 22
        flags.append(f"Uses high-abuse or low-trust TLD '.{tld}'")
    elif tld == "example":
        score += 10
        flags.append("Uses placeholder/non-official '.example' domain")

    # 6. URL shortener check
    if host in URL_SHORTENERS or any(host.endswith(f".{s}") for s in URL_SHORTENERS):
        score += 20
        flags.append(f"Uses URL shortener ({host}) that conceals the final destination")

    # 7. Indian bank / UPI lookalike & typosquatting check
    defanged_host = host.translate(CONFUSABLE_MAP)
    is_official = False
    impersonated_brand = None
    if not is_ip:
        for brand, official_domains in INDIAN_BRANDS.items():
            if _matches_official_domain(host, official_domains):
                is_official = True
                checks_passed.append(f"Matches official {brand.upper()} domain ({host})")
                break
            if brand in host or (len(brand) >= 4 and brand in defanged_host):
                impersonated_brand = brand.upper()
                score += 42
                flags.append(
                    f"Possible lookalike domain impersonating {brand.upper()} ('{host}')"
                )
                break

    # 8. Excessive subdomains or hyphens (skip for raw IP addresses)
    if not is_ip:
        labels = [lbl for lbl in host.split(".") if lbl]
        subdomain_count = max(0, len(labels) - 2)
        # Adjust for multi-part Indian TLDs like .co.in, .org.in, .gov.in
        if len(labels) >= 3 and labels[-2] in ("co", "org", "gov", "net", "ac", "res") and labels[-1] == "in":
            subdomain_count = max(0, len(labels) - 3)
        if subdomain_count >= 2:
            score += 14
            flags.append(f"Excessive subdomain depth ({subdomain_count} subdomains) used to obscure host")

        hyphen_count = host.count("-")
        if hyphen_count >= 2:
            score += 14
            flags.append(f"Multiple hyphens ({hyphen_count}) in domain name — common phishing pattern")
        elif hyphen_count == 1 and not is_official:
            score += 6
            flags.append("Hyphenated domain name — verify exact spelling before proceeding")

    # 9. Phishing path & query keywords
    matched_keywords = sorted({kw for kw in PHISHING_KEYWORDS if kw in path_and_query})
    if matched_keywords:
        keyword_penalty = min(30, 12 + (len(matched_keywords) - 1) * 8)
        if is_official:
            keyword_penalty = 0
        if keyword_penalty > 0:
            score += keyword_penalty
            flags.append(
                f"Phishing-linked path/query keywords detected: {', '.join(matched_keywords[:5])}"
            )

    # 10. Non-standard port or unusually long URL
    if parsed.port and parsed.port not in (80, 443):
        score += 15
        flags.append(f"Uses non-standard network port (:{parsed.port})")

    if len(original) > 120:
        score += 8
        flags.append(f"Unusually long URL ({len(original)} chars) may hide parameters")

    # 11. Official domain discount safety net if genuinely clean
    if is_official and not flags:
        score = 0

    if not flags:
        checks_passed.append("No suspicious TLDs, shorteners, or impersonation patterns found")

    final_score = clamp_score(score)
    level = score_to_level(final_score)

    return {
        "engine_used": "rules-only",
        "risk_score": final_score,
        "risk_level": level,
        "summary": _build_summary(level, host, len(flags), lang),
        "flags": [localize_url_flag(x, lang) for x in localize_items(flags, lang)],
        "checks_passed": localize_items(checks_passed, lang),
        "recommended_actions": get_actions("url", level, lang),
        "details": {
            "scheme": scheme,
            "host": host,
            "tld": f".{tld}" if tld else "",
            "impersonated_brand": impersonated_brand,
            "is_official_domain": is_official,
            "embedded_keywords": matched_keywords[:6],
            "local_threat_matches": len(threat_matches),
            "blocklist_match": bool(blocklist_hit),
            "blocklist_source": blocklist_hit["source"] if blocklist_hit else None,
            "blocklist_category": blocklist_hit["category"] if blocklist_hit else None,
        },
    }
