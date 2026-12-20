"""Built-in representative Indian scam seed list (64 entries).

Loaded idempotently into `blocklist_domains` with `source='indian_seed'` so
KavachAI has immediate offline protection against common Indian FinTech fraud
patterns without blocking any legitimate bank or government domain.
"""

from typing import List, Tuple

# (domain_or_url, category)
INDIAN_SEED_THREATS: List[Tuple[str, str]] = [
    # --- Fake Bank / PAN / KYC Update Scams (20) ---
    ("sbi-kyc-update-alert.example", "kyc_scam"),
    ("onlinesbi-kyc-verify.example", "kyc_scam"),
    ("yono-sbi-pan-update.example", "kyc_scam"),
    ("sbi-reward-points-kyc.example", "kyc_scam"),
    ("hdfcbank-netbanking-verify.example", "kyc_scam"),
    ("hdfc-pan-link-update.example", "kyc_scam"),
    ("hdfc-card-kyc-alert.example", "kyc_scam"),
    ("icicibank-kyc-suspended.example", "kyc_scam"),
    ("icici-imobile-verify.example", "kyc_scam"),
    ("axisbank-kyc-reactivate.example", "kyc_scam"),
    ("axis-creditcard-limit-kyc.example", "kyc_scam"),
    ("kotak-811-kyc-update.example", "kyc_scam"),
    ("pnb-one-pan-verify.example", "kyc_scam"),
    ("bob-world-kyc-alert.example", "kyc_scam"),
    ("canara-netbanking-kyc.example", "kyc_scam"),
    ("indusind-kyc-renewal.example", "kyc_scam"),
    ("idfc-first-pan-update.example", "kyc_scam"),
    ("bandhanbank-kyc-portal.example", "kyc_scam"),
    ("yesbank-account-unblock.example", "kyc_scam"),
    ("federalbank-kyc-verify.example", "kyc_scam"),

    # --- UPI / Cashback / Refund Lures (14) ---
    ("paytm-cashback-claim.example", "upi_lure"),
    ("paytm-kyc-wallet-verify.example", "upi_lure"),
    ("phonepe-reward-scratch.example", "upi_lure"),
    ("phonepe-refund-support.example", "upi_lure"),
    ("gpay-cashback-prize.example", "upi_lure"),
    ("googlepay-lucky-draw.example", "upi_lure"),
    ("bhim-upi-reversal.example", "upi_lure"),
    ("npci-upi-complaint-refund.example", "upi_lure"),
    ("upi-collect-refund-portal.example", "upi_lure"),
    ("cred-cashback-reward-claim.example", "upi_lure"),
    ("amazonpay-giftcard-refund.example", "upi_lure"),
    ("mobikwik-zip-kyc-claim.example", "upi_lure"),
    ("bharatpe-merchant-cashback.example", "upi_lure"),
    ("upi-instant-prize-claim.example", "upi_lure"),

    # --- Utility / Courier / Tax / Govt Phishing (14) ---
    ("electricity-bill-disconnect.example", "phishing"),
    ("bescom-power-cut-alert.example", "phishing"),
    ("msedcl-bill-pay-urgent.example", "phishing"),
    ("fastag-kyc-blacklist.example", "phishing"),
    ("nhai-fastag-update.example", "phishing"),
    ("indiapost-parcel-address.example", "phishing"),
    ("delhivery-package-customs.example", "phishing"),
    ("incometax-efiling-refund.example", "phishing"),
    ("epfo-pf-claim-portal.example", "phishing"),
    ("digilocker-aadhaar-verify.example", "phishing"),
    ("uidai-aadhaar-pan-link.example", "phishing"),
    ("echallan-traffic-fine-pay.example", "phishing"),
    ("trai-sim-block-verify.example", "phishing"),
    ("irctc-refund-fastclaim.example", "phishing"),

    # --- Digital Arrest / Law Enforcement Impersonation (8) ---
    ("mumbai-cybercrime-verify.example", "digital_arrest"),
    ("cbi-digital-arrest-notice.example", "digital_arrest"),
    ("ed-enforcement-summons.example", "digital_arrest"),
    ("customs-parcel-clearance-fee.example", "digital_arrest"),
    ("rbi-safe-custody-account.example", "digital_arrest"),
    ("supreme-court-online-bail.example", "digital_arrest"),
    ("ncb-narcotics-verification.example", "digital_arrest"),
    ("cybercell-aadhaar-freeze.example", "digital_arrest"),

    # --- Malicious APK / Remote-Access / Task Scams (8) ---
    ("sbi-yono-update-apk.example", "apk_scam"),
    ("hdfc-reward-download-apk.example", "apk_scam"),
    ("rto-challan-viewer-apk.example", "apk_scam"),
    ("pm-kisan-kyc-install-apk.example", "apk_scam"),
    ("indane-gas-bill-apk.example", "apk_scam"),
    ("telegram-daily-task-earn.example", "phishing"),
    ("youtube-like-review-job.example", "phishing"),
    ("instant-loan-no-cibil-app.example", "phishing"),
]
