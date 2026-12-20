"""Optional Groq enrichment with strict timeout and clean fallback."""

import os
from typing import Dict, List, Optional

try:
    from groq import Groq
except Exception:  # pragma: no cover
    Groq = None  # type: ignore

MODEL_NAME = "llama-3.3-70b-versatile"
LANGUAGE_NAMES = {
    "EN": "English",
    "HI": "Hindi (Devanagari script)",
    "MR": "Marathi (Devanagari script)",
}


def enrich_message_summary(
    message: str,
    risk_score: int,
    risk_level: str,
    flags: List[str],
    language: str,
) -> Optional[str]:
    """Return a concise Groq-generated explanation or None if unavailable."""
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key or api_key == "your_groq_api_key_here" or Groq is None:
        return None

    lang_label = LANGUAGE_NAMES.get(language, "English")
    flags_text = "; ".join(flags[:6]) if flags else "No rule-based red flags triggered."

    prompt = (
        f"You are KavachAI, an Indian FinTech scam-prevention assistant.\n"
        f"Respond in {lang_label} in 2 concise, plain-language sentences (no markdown, no emojis, no bullet points).\n"
        f"Explain why the following SMS/call transcript received a deterministic risk score of {risk_score}/100 ({risk_level}).\n"
        f"Do NOT invent a new score or contradict the score.\n"
        f"Triggered rule flags: {flags_text}\n"
        f"Message:\n\"\"\"{message[:1200]}\"\"\""
    )

    try:
        client = Groq(api_key=api_key, timeout=6.0, max_retries=0)
        completion = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {
                    "role": "system",
                    "content": "Be factual, calm, concise, and never invent guarantees or risk scores.",
                },
                {"role": "user", "content": prompt},
            ],
            temperature=0.2,
            max_tokens=160,
        )
        text = (completion.choices[0].message.content or "").strip()
        return text or None
    except Exception:
        return None
