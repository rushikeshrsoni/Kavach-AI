"""Real UPI URI (upi://pay?...) parser and payment-intent risk analyzer."""

import re
from typing import Dict, List
from urllib.parse import parse_qs, unquote, urlparse

from database import lookup_threat_reports
from .localization import clamp_score, get_actions, normalize_language, score_to_level

VPA_REGEX = re.compile(r"^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$")

HIGH_RISK_NOTE_KEYWORDS = [
    "refund", "cashback", "kyc", "prize", "lottery", "receive", "collect",
    "reward", "winner", "bonus", "claim", "verify", "verification", "olx",
    "army", "customs", "fine", "arrest", "deposit", "unlock", "reversal",
]

SUSPICIOUS_VPA_KEYWORDS = [
    "refund", "cashback", "kyc", "support", "helpdesk", "customercare",
    "prize", "reward", "verify", "sbi", "hdfc", "icici", "axis", "paytm-care",
    "npci", "rbi", "police", "cyber",
]


def _build_summary(level: str, pa: str, am: str, lang: str) -> str:
    amount_clause = {
        "EN": f" of INR {am}" if am else "",
        "HI": f" (राशि INR {am})" if am else "",
        "MR": f" (रक्कम INR {am})" if am else "",
    }[lang]
    summaries = {
        "High": {
            "EN": f"High risk UPI request to '{pa or 'unknown VPA'}'{amount_clause}. Entering your UPI PIN will DEBIT money from your account.",
            "HI": f"'{pa or 'अज्ञात VPA'}' को उच्च जोखिम वाला UPI अनुरोध{amount_clause}। UPI PIN डालने से आपके खाते से पैसे कटेंगे (DEBIT)।",
            "MR": f"'{pa or 'अज्ञात VPA'}' कडे उच्च धोक्याची UPI विनंती{amount_clause}. UPI PIN टाकल्यास तुमच्या खात्यातून पैसे वजा (DEBIT) होतील.",
        },
        "Medium": {
            "EN": f"Caution on UPI payment intent to '{pa or 'unknown VPA'}'{amount_clause}. Entering your UPI PIN will DEBIT funds — verify payee first.",
            "HI": f"'{pa or 'अज्ञात VPA'}' को UPI भुगतान अनुरोध{amount_clause}। UPI PIN डालने पर पैसे कटेंगे (DEBIT) — पहले नाम जांचें।",
            "MR": f"'{pa or 'अज्ञात VPA'}' कडे UPI पेमेंट विनंती{amount_clause}. UPI PIN टाकल्यास पैसे वजा (DEBIT) होतील — आधी नाव तपासा.",
        },
        "Low": {
            "EN": f"Standard UPI payment intent to '{pa}'{amount_clause}. Entering your UPI PIN will DEBIT money to this recipient.",
            "HI": f"'{pa}' के लिए सामान्य UPI भुगतान अनुरोध{amount_clause}। UPI PIN डालने पर इस प्राप्तकर्ता को पैसे भेजे (DEBIT) जाएंगे।",
            "MR": f"'{pa}' साठी सामान्य UPI पेमेंट विनंती{amount_clause}. UPI PIN टाकल्यास या प्राप्तकर्त्याला पैसे पाठवले (DEBIT) जातील.",
        },
    }
    return summaries[level][lang]


def analyze_upi(payload: str, language: str = "EN") -> Dict:
    lang = normalize_language(language)
    raw = payload.strip()

    score = 0
    flags: List[str] = []
    checks_passed: List[str] = []

    is_upi_uri = raw.lower().startswith("upi://")
    pa = pn = am = tn = mc = cu = tr = mode = ""
    scheme_action = "pay"

    if is_upi_uri:
        parsed = urlparse(raw)
        scheme_action = (parsed.netloc or parsed.path or "pay").lower().strip("/")
        qs = parse_qs(parsed.query, keep_blank_values=True)

        def get_param(key: str) -> str:
            vals = qs.get(key) or qs.get(key.upper()) or []
            return unquote(vals[0]).strip() if vals else ""

        pa = get_param("pa")
        pn = get_param("pn")
        am = get_param("am")
        tn = get_param("tn")
        mc = get_param("mc")
        cu = (get_param("cu") or "INR").upper()
        tr = get_param("tr")
        mode = get_param("mode")

        if scheme_action == "collect":
            score += 25
            flags.append("Uses 'upi://collect' intent — approving with your PIN will DEBIT funds")
        else:
            checks_passed.append(f"Standard UPI scheme ('upi://{scheme_action}') parsed")
    elif VPA_REGEX.match(raw):
        pa = raw
        cu = "INR"
        checks_passed.append("Valid bare UPI ID (VPA) format detected")
    else:
        return {
            "engine_used": "rules-only",
            "risk_score": 35,
            "risk_level": "Medium",
            "summary": (
                "Payload is not a standard 'upi://pay?...' URI or valid VPA. "
                "Verify manually before scanning or paying."
            ),
            "flags": ["Unrecognized UPI URI or QR payload format"],
            "checks_passed": [],
            "recommended_actions": get_actions("upi", "Medium", lang),
            "details": {
                "raw_payload": raw[:200],
                "pin_action": "UNKNOWN — DO NOT ENTER PIN FOR REFUNDS",
                "is_upi_uri": False,
            },
        }

    # 0. Query local SQLite threat_reports FIRST for exact UPI URI or VPA
    candidates = [raw]
    if pa:
        candidates.append(pa)
    threat_matches = lookup_threat_reports(candidates)
    for match in threat_matches:
        count = int(match.get("report_count", 1))
        boost = min(55, 40 + (count - 1) * 6)
        score += boost
        flags.append(f"Matched local threat database (reported {count} times)")

    # Validate VPA (pa)
    if not pa:
        score += 35
        flags.append("Missing payee UPI ID ('pa' parameter)")
    elif not VPA_REGEX.match(pa):
        score += 28
        flags.append(f"Malformed UPI ID ('pa={pa}')")
    else:
        vpa_user = pa.split("@", 1)[0].lower()
        checks_passed.append(f"Valid VPA format ({pa})")
        matched_vpa_terms = [kw for kw in SUSPICIOUS_VPA_KEYWORDS if kw in vpa_user]
        if matched_vpa_terms:
            score += 26
            flags.append(
                f"Suspicious keyword in UPI handle '{pa}': {', '.join(matched_vpa_terms[:4])}"
            )

    # Validate amount (am)
    numeric_amount = None
    if am:
        try:
            numeric_amount = float(am)
            if numeric_amount <= 0:
                score += 18
                flags.append(f"Unusual non-positive amount parameter (am={am})")
            elif numeric_amount >= 10000 and not mc:
                score += 24
                flags.append(
                    f"High pre-filled amount (INR {numeric_amount:,.2f}) without a merchant category code ('mc')"
                )
            elif numeric_amount >= 2000:
                score += 10
                flags.append(f"Pre-filled amount of INR {numeric_amount:,.2f} — verify before entering PIN")
        except ValueError:
            score += 15
            flags.append(f"Invalid numeric amount format ('am={am}')")
    else:
        checks_passed.append("No forced pre-filled amount (user enters amount manually)")

    # Validate merchant code (mc)
    if mc:
        if re.fullmatch(r"\d{4}", mc) and mc != "0000":
            checks_passed.append(f"Merchant category code present (mc={mc})")
        else:
            score += 12
            flags.append(f"Generic or placeholder merchant code ('mc={mc}')")
    elif is_upi_uri and (pn or am):
        score += 10
        flags.append("Missing merchant category code ('mc') — recipient may be an unverified personal account")

    # Validate payee name (pn)
    if pn:
        pn_lower = pn.lower()
        pn_hits = [kw for kw in HIGH_RISK_NOTE_KEYWORDS + ["support", "helpdesk", "customer care", "official"] if kw in pn_lower]
        if pn_hits:
            score += 24
            flags.append(f"Payee name '{pn}' contains high-risk/impersonation term(s): {', '.join(pn_hits[:4])}")
    elif is_upi_uri:
        score += 10
        flags.append("Missing payee display name ('pn' parameter)")

    # Validate transaction note (tn)
    if tn:
        tn_lower = tn.lower()
        tn_hits = sorted({kw for kw in HIGH_RISK_NOTE_KEYWORDS if kw in tn_lower})
        if tn_hits:
            score += min(48, 32 + (len(tn_hits) - 1) * 8)
            flags.append(
                f"High-risk transaction note keyword(s) ({', '.join(tn_hits[:5])}) — classic 'collect/refund PIN scam' indicator"
            )
    else:
        checks_passed.append("No deceptive refund/prize keywords in transaction note")

    # Currency check
    if cu and cu != "INR":
        score += 18
        flags.append(f"Unexpected currency code '{cu}' (expected INR for domestic UPI)")

    final_score = clamp_score(score)
    level = score_to_level(final_score)

    return {
        "engine_used": "rules-only",
        "risk_score": final_score,
        "risk_level": level,
        "summary": _build_summary(level, pa, am, lang),
        "flags": flags,
        "checks_passed": checks_passed,
        "recommended_actions": get_actions("upi", level, lang),
        "details": {
            "is_upi_uri": is_upi_uri,
            "intent_type": scheme_action,
            "pin_action": "DEBIT (Money leaves your account)",
            "pa": pa,
            "pn": pn,
            "am": am,
            "cu": cu,
            "tn": tn,
            "mc": mc,
            "tr": tr,
            "mode": mode,
            "local_threat_matches": len(threat_matches),
        },
    }
