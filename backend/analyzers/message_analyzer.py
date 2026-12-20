"""Real pattern detector for Indian SMS, WhatsApp, and Digital Arrest scripts."""

import re
from typing import Dict, List, Tuple

from urllib.parse import urlparse

from database import lookup_blocklist_entry, lookup_threat_reports
from .groq_client import enrich_message_summary
from .localization import localize_message_flag, clamp_score, get_actions, normalize_language, score_to_level
from .url_analyzer import analyze_url

URL_REGEX = re.compile(
    r"(?:https?://[^\s<>\"')]+)|(?:www\.[^\s<>\"')]+)",
    re.IGNORECASE,
)

PHONE_REGEX = re.compile(r"(?:\+?91[\s-]?)?([6-9]\d{9})\b")
VPA_INLINE_REGEX = re.compile(r"\b([a-zA-Z0-9._-]{2,64}@[a-zA-Z][a-zA-Z0-9.-]{1,32})\b")

# Category -> (weight, description, list of regex patterns)
SIGNAL_RULES: List[Tuple[str, int, str, List[str]]] = [
    (
        "digital_arrest",
        40,
        "Digital Arrest / law-enforcement intimidation language detected",
        [
            r"\bdigital\s+arrest\b",
            r"\bcyber\s+crime\s+branch\b",
            r"\bmoney\s+laundering\b",
            r"\bdo\s+not\s+disconnect\b",
            r"\bdo\s+not\s+inform\s+(?:family|anyone|police)\b",
            r"\bstay\s+on\s+(?:this\s+)?(?:skype|video|whatsapp)?\s*call\b",
            r"\barrest\s+warrant\b",
            r"\bnarcotics\b",
            r"\bparcel\s+seized\b",
            r"\bverification\s+deposit\b",
        ],
    ),
    (
        "authority_fear",
        22,
        "Impersonation of police, CBI, customs, RBI, or government agency",
        [
            r"\b(cbi|ed|rbi|trai|ncb|customs)\b",
            r"\bpolice\b",
            r"\bsupreme\s+court\b",
            r"\blegal\s+action\b",
            r"\bcase\s+(?:is\s+)?registered\b",
            r"\baadhaar\s+(?:linked|misuse|seized|suspended)\b",
            r"\bpan\s+(?:suspended|blocked|invalid)\b",
        ],
    ),
    (
        "urgency_threat",
        24,
        "Urgency or account-suspension threat designed to force hasty action",
        [
            r"\baccount\s+will\s+be\s+(?:blocked|suspended|closed|frozen|deactivated)\b",
            r"\b(?:blocked|suspended|deactivated)\s+(?:today|tonight|immediately)\b",
            r"\bwithin\s+(?:\d+\s*(?:hrs?|hours?|mins?|minutes?)|24\s*hours)\b",
            r"\bimmediately\b",
            r"\burgent(?:ly)?\b",
            r"\blast\s+(?:warning|chance|notice)\b",
            r"\bpower\s+(?:will\s+be\s+)?(?:disconnected|cut)\b",
            r"\belectricity\s+(?:bill|power)\b",
            r"\bsim\s+(?:will\s+be\s+)?(?:blocked|disconnected|deactivated)\b",
        ],
    ),
    (
        "kyc_lure",
        20,
        "KYC / PAN verification lure commonly used in Indian banking SMS scams",
        [
            r"\bkyc\s+(?:update|pending|expired|verification)\b",
            r"\bupdate\s+(?:your\s+)?(?:pan|kyc|aadhaar)\b",
            r"\bpending\s+pan/?kyc\b",
            r"\bcomplete\s+verification\b",
        ],
    ),
    (
        "credential_harvest",
        32,
        "Requests sensitive credentials (OTP, UPI PIN, CVV, MPIN, password)",
        [
            r"\b(?:share|send|enter|tell|give|confirm|verify)\s+(?:your\s+)?(?:otp|upi\s*pin|mpin|cvv|pin|password|netbanking)\b",
            r"\b(?:otp|upi\s*pin|mpin|cvv)\s+(?:is\s+)?required\b",
            r"\bforward\s+(?:this\s+)?otp\b",
        ],
    ),
    (
        "remote_access_apk",
        38,
        "Remote-access app or APK sideloading request (high account-takeover risk)",
        [
            r"\b(anydesk|teamviewer|quicksupport|rustdesk|ammyy)\b",
            r"\binstall\s+(?:this\s+)?(?:apk|app|file)\b",
            r"\.apk\b",
            r"\bscreen\s*shar(?:e|ing)\b",
        ],
    ),
    (
        "reward_job_lure",
        22,
        "Fake reward, lottery, cashback, refund, or work-from-home task lure",
        [
            r"\b(?:won|winner|lottery|lucky\s+draw)\b",
            r"\bclaim\s+(?:your\s+)?(?:prize|reward|cashback|refund|bonus)\b",
            r"\bpart[\s-]?time\s+job\b",
            r"\bearn\s+(?:rs\.?|inr|₹)?\s*\d[\d,]*\s*(?:per\s+day|daily)\b",
            r"\bprepaid\s+task\b",
        ],
    ),
    (
        "callback_number",
        10,
        "Directs user to call an unverified personal mobile number",
        [
            r"\bcall\s+(?:now\s+)?(?:\+?91[\s-]?)?[6-9]\d[\dxX]{8}\b",
            r"\bwhatsapp\s+(?:on|at)\s+(?:\+?91[\s-]?)?[6-9]\d[\dxX]{8}\b",
        ],
    ),
]

LEGITIMATE_OTP_PATTERNS = [
    r"\bdo\s+not\s+share\s+(?:this\s+)?otp\b",
    r"\bnever\s+(?:share|calls?\s+to\s+ask\s+for)\s+(?:your\s+)?otp\b",
    r"\bbank\s+never\s+calls\b",
    r"\bvalid\s+for\s+\d+\s*(?:min|mins|minutes)\b",
    r"\bis\s+your\s+otp\s+for\b",
]


def _build_summary(level: str, flag_count: int, url_count: int, lang: str) -> str:
    url_note = {
        "EN": f" Includes {url_count} embedded link(s) inspected automatically." if url_count else "",
        "HI": f" इसमें {url_count} लिंक की स्वतः जांच की गई।" if url_count else "",
        "MR": f" यात {url_count} लिंकची आपोआप तपासणी केली आहे." if url_count else "",
    }[lang]

    summaries = {
        "High": {
            "EN": f"High scam likelihood: {flag_count} strong fraud indicator(s) detected in this text.{url_note}",
            "HI": f"उच्च स्कैम जोखिम: इस संदेश में {flag_count} गंभीर धोखाधड़ी संकेत पाए गए।{url_note}",
            "MR": f"उच्च स्कॅम धोका: या संदेशात {flag_count} गंभीर फसवणुकीचे संकेत आढळले.{url_note}",
        },
        "Medium": {
            "EN": f"Suspicious cues found ({flag_count} indicator(s)) — verify independently before responding.{url_note}",
            "HI": f"संदिग्ध संकेत मिले ({flag_count}) — जवाब देने से पहले स्वतंत्र पुष्टि करें।{url_note}",
            "MR": f"संशयास्पद संकेत आढळले ({flag_count}) — प्रतिसाद देण्यापूर्वी खात्री करा.{url_note}",
        },
        "Low": {
            "EN": f"No high-risk scam patterns detected in this message.{url_note}",
            "HI": f"इस संदेश में उच्च जोखिम वाला स्कैम पैटर्न नहीं मिला।{url_note}",
            "MR": f"या संदेशात उच्च धोक्याचा स्कॅम पॅटर्न आढळला नाही.{url_note}",
        },
    }
    return summaries[level][lang]


def analyze_message(message: str, language: str = "EN") -> Dict:
    lang = normalize_language(language)
    text = message.strip()
    lower = text.lower()

    score = 0
    flags: List[str] = []
    checks_passed: List[str] = []
    matched_categories: List[str] = []

    # 0. Query SQLite `blocklist_domains` & `threat_reports` FIRST
    candidates: List[str] = []
    blocklist_hits = []
    seen_blocklist_sources = set()
    for ph in PHONE_REGEX.findall(text):
        candidates.append(ph)
    for vpa in VPA_INLINE_REGEX.findall(text):
        candidates.append(vpa.lower())
    for raw_u in URL_REGEX.findall(text):
        clean_u = raw_u.rstrip(".,;:!?)")
        candidates.append(clean_u.lower())
        parsed_host = (urlparse(clean_u if "://" in clean_u else f"http://{clean_u}").hostname or "").lower()
        if parsed_host:
            candidates.append(parsed_host)
        hit = lookup_blocklist_entry(clean_u) or (lookup_blocklist_entry(parsed_host) if parsed_host else None)
        if hit and hit["source"] not in seen_blocklist_sources:
            seen_blocklist_sources.add(hit["source"])
            blocklist_hits.append(hit)
            score = max(score, 94)
            flags.append(f"Matched known fraud database (source: {hit['source']})")

    threat_matches = lookup_threat_reports(candidates)
    for match in threat_matches:
        count = int(match.get("report_count", 1))
        boost = min(50, 36 + (count - 1) * 5)
        score += boost
        flags.append(f"Matched local threat database (reported {count} times)")

    for cat, weight, description, patterns in SIGNAL_RULES:
        hits = [p for p in patterns if re.search(p, lower, flags=re.IGNORECASE)]
        if hits:
            # Slight bonus when multiple distinct patterns in the same high-severity rule match
            bonus = min(10, (len(hits) - 1) * 4)
            score += weight + bonus
            matched_categories.append(cat)
            flags.append(f"{description} ({len(hits)} match{'es' if len(hits) > 1 else ''})")

    # Inspect every embedded URL using the real URL analyzer
    raw_urls = URL_REGEX.findall(text)
    embedded_url_results: List[Dict] = []
    seen_urls = set()
    for found_url in raw_urls:
        clean_url = found_url.rstrip(".,;:!?)")
        if clean_url in seen_urls:
            continue
        seen_urls.add(clean_url)
        url_res = analyze_url(clean_url, language=lang)
        embedded_url_results.append(
            {
                "url": clean_url,
                "risk_score": url_res["risk_score"],
                "risk_level": url_res["risk_level"],
                "flags": url_res["flags"],
            }
        )
        if url_res["risk_score"] >= 30:
            score += min(35, int(url_res["risk_score"] * 0.55))
            flags.append(
                f"Embedded URL '{clean_url}' flagged as {url_res['risk_level']} risk ({url_res['risk_score']}/100)"
            )
        else:
            checks_passed.append(f"Embedded URL '{clean_url}' showed low heuristic risk")

    # Detect genuine transactional OTP safety warning (reduces false positives)
    otp_notice_hits = sum(
        1 for p in LEGITIMATE_OTP_PATTERNS if re.search(p, lower, flags=re.IGNORECASE)
    )
    if otp_notice_hits >= 2 and not embedded_url_results and "credential_harvest" not in matched_categories:
        score = max(0, score - 12)
        checks_passed.append("Contains standard bank anti-fraud OTP warning language")

    if not flags:
        checks_passed.append("No Digital Arrest, urgency threat, or credential-harvesting patterns found")
        if not embedded_url_results:
            checks_passed.append("No embedded links found")

    final_score = clamp_score(score)
    level = score_to_level(final_score)

    engine_used = "rules-only"
    summary = _build_summary(level, len(flags), len(embedded_url_results), lang)

    # Optional Groq enrichment with strict timeout & silent fallback to rules-only
    groq_summary = enrich_message_summary(
        message=text,
        risk_score=final_score,
        risk_level=level,
        flags=flags,
        language=lang,
    )
    if groq_summary:
        summary = groq_summary
        engine_used = "rules+groq"

    return {
        "engine_used": engine_used,
        "risk_score": final_score,
        "risk_level": level,
        "summary": summary,
        "flags": [localize_message_flag(f, lang) for f in flags],
        "checks_passed": checks_passed,
        "recommended_actions": get_actions("message", level, lang),
        "details": {
            "matched_categories": matched_categories,
            "embedded_urls": embedded_url_results,
            "char_count": len(text),
            "local_threat_matches": len(threat_matches),
            "blocklist_matches": len(blocklist_hits),
        },
    }
