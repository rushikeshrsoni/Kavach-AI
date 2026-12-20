from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from analyzers.message_analyzer import analyze_message
from analyzers.upi_analyzer import analyze_upi
from analyzers.url_analyzer import analyze_url
from database import (
    get_recent_reports,
    get_recent_scans,
    get_stats,
    init_db,
    log_scan,
    upsert_threat_report,
)
from threat_feed import sync_threat_feeds

load_dotenv()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="KavachAI API",
    description="Database-backed real-time scam inspection backend for KavachAI.",
    version="0.3.0",
    lifespan=lifespan,
)

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://kavach-ai-chi.vercel.app", "*"],
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class UrlScanRequest(BaseModel):
    url: str = Field(..., min_length=1, max_length=2048)
    language: Literal["EN", "HI", "MR"] = "EN"


class MessageScanRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=8000)
    language: Literal["EN", "HI", "MR"] = "EN"


class UpiScanRequest(BaseModel):
    payload: str = Field(..., min_length=1, max_length=2048)
    language: Literal["EN", "HI", "MR"] = "EN"


class ThreatReportRequest(BaseModel):
    indicator_type: Literal["url", "upi", "phone", "domain"]
    indicator_value: str = Field(..., min_length=2, max_length=500)
    category: Literal["phishing", "kyc_scam", "digital_arrest", "fake_qr"]
    notes: str = Field(default="", max_length=500)


class ScanResponse(BaseModel):
    id: int
    engine_used: Literal["rules+groq", "rules-only"]
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: Literal["Low", "Medium", "High"]
    summary: str
    flags: List[str]
    checks_passed: List[str] = Field(default_factory=list)
    recommended_actions: List[str]
    details: Dict[str, Any] = Field(default_factory=dict)
    analyzed_at: str


def _timestamp_utc() -> str:
    return datetime.now(timezone.utc).isoformat()


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "KavachAI", "version": "0.3.0"}


@app.post("/api/scan/url", response_model=ScanResponse)
def scan_url(req: UrlScanRequest):
    cleaned = req.url.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="URL cannot be empty.")
    result = analyze_url(cleaned, language=req.language)
    timestamp = _timestamp_utc()
    scan_id = log_scan(
        scan_type="url",
        input_value=cleaned,
        risk_score=result["risk_score"],
        risk_level=result["risk_level"],
        engine_used=result["engine_used"],
        flags=result["flags"],
        language=req.language,
        created_at=timestamp,
    )
    result["id"] = scan_id
    result["analyzed_at"] = timestamp
    return result


@app.post("/api/scan/message", response_model=ScanResponse)
def scan_message(req: MessageScanRequest):
    cleaned = req.message.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")
    result = analyze_message(cleaned, language=req.language)
    timestamp = _timestamp_utc()
    scan_id = log_scan(
        scan_type="message",
        input_value=cleaned,
        risk_score=result["risk_score"],
        risk_level=result["risk_level"],
        engine_used=result["engine_used"],
        flags=result["flags"],
        language=req.language,
        created_at=timestamp,
    )
    result["id"] = scan_id
    result["analyzed_at"] = timestamp
    return result


@app.post("/api/scan/upi", response_model=ScanResponse)
def scan_upi(req: UpiScanRequest):
    cleaned = req.payload.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="UPI payload cannot be empty.")
    result = analyze_upi(cleaned, language=req.language)
    timestamp = _timestamp_utc()
    scan_id = log_scan(
        scan_type="upi",
        input_value=cleaned,
        risk_score=result["risk_score"],
        risk_level=result["risk_level"],
        engine_used=result["engine_used"],
        flags=result["flags"],
        language=req.language,
        created_at=timestamp,
    )
    result["id"] = scan_id
    result["analyzed_at"] = timestamp
    return result


@app.get("/api/history")
def scan_history(limit: int = Query(default=20, ge=1, le=100)):
    items = get_recent_scans(limit=limit)
    return {"items": items, "count": len(items)}


@app.post("/api/report")
def submit_report(req: ThreatReportRequest):
    try:
        record = upsert_threat_report(
            indicator_type=req.indicator_type,
            indicator_value=req.indicator_value,
            category=req.category,
            notes=req.notes,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"status": "reported", "report": record}


@app.get("/api/reports/recent")
def recent_reports(limit: int = Query(default=15, ge=1, le=100)):
    items = get_recent_reports(limit=limit)
    return {"items": items, "count": len(items)}


@app.get("/api/stats")
def platform_stats():
    return get_stats()


@app.post("/api/feeds/sync")
def sync_feeds():
    return sync_threat_feeds()
