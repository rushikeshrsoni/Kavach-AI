export const SUPPORTED_LANGUAGES = ['EN', 'HI', 'MR'];
export const DEFAULT_LANGUAGE = 'EN';
export const LANGUAGE_STORAGE_KEY = 'kavachai_language';

export const LANG_HTML_MAP = {
  EN: 'en',
  HI: 'hi',
  MR: 'mr',
};

export const SAMPLE_PAYLOADS = {
  'fake-sbi-kyc': {
    tab: 'message',
    value:
      'Dear SBI user, your YONO account will be blocked today due to pending PAN/KYC update. Complete verification immediately at http://sbi-kyc-update-alert.example/login or call 98XXXXXX12.',
  },
  'digital-arrest': {
    tab: 'message',
    value:
      'This is Mumbai Cyber Crime Branch. A parcel seized under your Aadhaar contains illegal items and a money laundering case is registered. Stay on this Skype video call — do not disconnect or inform family. Transfer verification deposit to avoid immediate digital arrest.',
  },
  'lookalike-url': {
    tab: 'url',
    value: 'https://hdfcbank-netbanking-verify.example/reward-claim?ref=8821',
  },
  'genuine-otp': {
    tab: 'message',
    value:
      '482913 is your OTP for a transaction of INR 1,250.00 at MERCH-STORE on your Card ending 4421. Valid for 10 mins. Do NOT share this OTP with anyone — Bank never calls to ask for OTP.',
  },
};

export const TRANSLATIONS = {
  EN: {
    meta: {
      title: 'Kavach AI — Stop scams before you enter your UPI PIN',
      description:
        'Inspect suspicious links, SMS, call scripts, and UPI QR codes before money leaves your account.',
    },
    nav: {
      brand: 'KAVACH AI',
      primaryLabel: 'Primary navigation',
      mobileLabel: 'Mobile navigation',
      languageSelectorLabel: 'Language selector',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      scanner: 'Scanner',
      howItWorks: 'How It Works',
      safetyTips: 'Safety Tips',
      startScan: 'Start Scan',
    },
    hero: {
      headline: 'Stop scams before you enter your UPI PIN.',
      subtitle:
        'Inspect suspicious links, SMS, call scripts, and UPI QR codes before money leaves your account.',
      readinessLabel: 'Inspection readiness',
      readinessStrip: [
        'UPI Intent Ready',
        'Phishing Heuristics',
        '1930 Guidance',
      ],
    },
    engine: {
      online: 'ENGINE ONLINE',
      onlineRight: 'FASTAPI · LOCAL',
      offline: 'BACKEND OFFLINE',
      offlineRight: 'START PORT 8000',
      checking: 'CHECKING ENGINE',
      checkingRight: 'LOCAL PRE-CHECK',
      recheckTitle: 'Recheck backend health',
    },
    scanner: {
      tablistLabel: 'Scam inspection modes',
      tabs: [
        { id: 'url', num: '01', label: 'URL Scanner' },
        { id: 'message', num: '02', label: 'Message / Call' },
        { id: 'qr', num: '03', label: 'UPI & QR Code' },
      ],
      urlPlaceholder: 'https://suspicious-link.example/verify-kyc',
      urlButton: 'Analyze URL',
      urlEmptyError: 'Enter a link to inspect before analyzing.',
      msgPlaceholder:
        'Paste an SMS, WhatsApp forward, or Digital Arrest call transcript...',
      msgMetaHint: 'SMS / WhatsApp / Call Transcript',
      msgCharCount: (count) => `${count} chars`,
      msgButton: 'Analyze Message',
      msgEmptyError: 'Paste a message or call script before analyzing.',
      qrTitle: 'Drop a UPI QR screenshot or click to browse',
      qrHint: 'PNG, JPG, or WEBP up to 5 MB',
      qrLocalNote: 'Decoded locally in browser',
      qrUploadAria: 'Upload UPI QR code image',
      qrDecoding: 'Decoding QR image locally...',
      qrDecodingButton: 'Decoding QR...',
      qrPasteLabel: 'Or paste raw upi://pay?... URI or VPA',
      qrPastePlaceholder:
        'upi://pay?pa=merchant@okaxis&pn=Store&am=500&tn=Order',
      qrButton: 'Analyze UPI',
      qrEmptyError:
        'Upload a UPI QR image or paste a upi://pay?... string before analyzing.',
      qrUndecodedError:
        'No QR string was decoded. Upload a clearer QR image or paste a upi://pay?... URI.',
      qrNoCodeFound:
        'No readable QR code found in this image. Try a clearer crop or paste the upi://pay?... string below.',
      qrCanvasError: 'Browser canvas context unavailable for QR decoding.',
      qrLoadError: 'Could not load the selected image file.',
      qrTypeError:
        'Unsupported file format. Please upload a PNG, JPG, or WEBP image.',
      qrSizeError: 'File exceeds 5 MB. Choose a smaller screenshot.',
      qrClear: 'Remove',
      qrPreviewAlt: (name) => `Preview of ${name}`,
      samplesLabel: 'Try sample',
      sampleLabels: {
        'fake-sbi-kyc': 'Fake SBI KYC',
        'digital-arrest': 'Digital Arrest Script',
        'lookalike-url': 'Lookalike Bank URL',
        'genuine-otp': 'Genuine Bank OTP',
      },
      analyzing: 'Analyzing...',
      genericScanError: 'Unable to complete scan. Please try again.',
      networkError:
        'Unable to reach Kavach AI backend at https://kavach-ai-i4yy.onrender.com. Start the FastAPI server and try again.',
    },
    result: {
      regionLabel: 'Scan analysis result',
      levels: {
        Low: 'Low Risk',
        Medium: 'Medium Risk',
        High: 'High Risk',
      },
      redFlags: 'Triggered Red Flags',
      checksPassed: 'Checks Passed',
      recommendedActions: 'Recommended Actions',
      copyHelpline: 'Copy 1930 Helpline',
      copiedHelpline: 'Copied 1930',
      analyzed: 'Analyzed',
      fields: {
        scheme: 'Scheme',
        parsedHost: 'Parsed Host',
        pa: 'Payee VPA (pa)',
        pn: 'Payee Name (pn)',
        am: 'Amount (am)',
        mc: 'Merchant Code (mc)',
        tn: 'Note (tn)',
        pinAction: 'PIN Action',
        manualEntry: 'Manual entry',
        notProvided: 'Not provided',
        debitDefault: 'DEBIT',
      },
    },
    howItWorks: {
      eyebrow: 'Process',
      title: 'Built to pause high-pressure moments.',
      steps: [
        {
          num: '01',
          title: 'Rule & QR Inspection',
          description:
            'Extracts domains, redirect patterns, UPI collect URIs, and embedded merchant parameters locally before any action.',
        },
        {
          num: '02',
          title: 'AI Contextual Check',
          description:
            'Evaluates urgency cues, impersonation language, and Digital Arrest scripts commonly used in Indian payment fraud.',
        },
        {
          num: '03',
          title: 'Actionable Alerts',
          description:
            'Delivers plain-language next steps in English, Hindi, or Marathi so you know when to pause, verify, or report.',
        },
      ],
    },
    safety: {
      label: 'Safety Tips',
      tips: [
        {
          id: 'pin',
          title: 'Receiving money never needs a UPI PIN',
          body: 'If a buyer or caller asks you to scan a QR or enter your PIN to claim a refund or prize, decline immediately.',
        },
        {
          id: 'arrest',
          title: 'Digital arrest calls are not real',
          body: 'Police, CBI, and courts never conduct interrogations over video call or demand verification transfers.',
        },
        {
          id: 'report',
          title: 'Report suspected fraud within minutes',
          body: 'Save screenshots and contact Cyber Crime Helpline 1930 or cybercrime.gov.in if money has already moved.',
        },
      ],
    },
    disclaimer:
      'Kavach AI provides AI-assisted risk guidance, not a 100% guarantee. Never share your UPI PIN or OTP with anyone.',
    stats: {
      eyebrow: 'Live Activity',
      totalScans: 'Total Scans',
      highRiskCaught: 'High-Risk Caught',
      communityReports: 'Community Reports',
      blocklistDomains: 'Blocked URLs',
      syncLiveBtn: 'Sync Live Threat DB',
      syncingBtn: 'Syncing...',
      syncFeedbackOk: (added, total) =>
        `Synced +${added.toLocaleString()} new entries (${total.toLocaleString()} total blocked).`,
      syncFeedbackUpToDate: (total) =>
        `Threat DB up to date (${total.toLocaleString()} blocked entries active).`,
      syncFeedbackOffline: (total) =>
        `Offline/rate-limited — ${total.toLocaleString()} local entries active.`,
      viewLog: 'View Threat Log',
      offline: 'Stats unavailable',
    },
    report: {
      button: 'Report this Scam',
      title: 'Report Scam Indicator',
      subtitle:
        'Adds this indicator to the local SQLite threat database so future scans flag it immediately.',
      typeLabel: 'Indicator Type',
      valueLabel: 'Indicator Value',
      categoryLabel: 'Category',
      notesLabel: 'Notes (optional)',
      notesPlaceholder: 'Brief context (e.g., pretended to be SBI KYC team)',
      submit: 'Submit Report',
      submitting: 'Saving...',
      cancel: 'Cancel',
      emptyValue: 'Enter a URL, domain, UPI ID, or phone number to report.',
      success: (count) =>
        `Saved to local threat database (total reports: ${count}).`,
      error: 'Could not save report. Ensure the backend is running.',
      types: {
        url: 'URL',
        domain: 'Domain',
        upi: 'UPI ID / URI',
        phone: 'Phone',
      },
      categories: {
        phishing: 'Phishing',
        kyc_scam: 'KYC Scam',
        digital_arrest: 'Digital Arrest',
        fake_qr: 'Fake QR',
      },
    },
    log: {
      eyebrow: 'Threat Intelligence',
      title: 'Recent Scans & Community Reports',
      refresh: 'Refresh',
      syncFeeds: 'Sync Feed',
      syncing: 'Syncing...',
      tabScans: '01 Recent Scans',
      tabReports: '02 Community Reports',
      emptyScans: 'No scans recorded yet. Run your first check above to populate the log.',
      emptyReports:
        'No community indicators reported yet. Flag a Medium or High risk scan to add one.',
      offline: 'Backend offline — start FastAPI on port 8000 to load live SQLite logs.',
      syncSuccess: (count, total) =>
        `Synced ${count} domains (${total} total in blocklist).`,
      syncDegraded: (total) =>
        `Feeds offline or rate-limited — kept existing ${total} blocklist domain(s).`,
      syncError: 'Feed sync failed — local scans continue unaffected.',
      cols: {
        type: 'Type',
        input: 'Input',
        score: 'Score',
        engine: 'Engine',
        time: 'Time',
        category: 'Category',
        reports: 'Reports',
        lastSeen: 'Last Reported',
      },
    },
  },

  HI: {
    meta: {
      title: 'Kavach AI — UPI PIN डालने से पहले स्कैम को रोकें',
      description:
        'पैसे कटने से पहले संदिग्ध लिंक, SMS, कॉल स्क्रिप्ट और UPI QR कोड की जांच करें।',
    },
    nav: {
      brand: 'KAVACH AI',
      primaryLabel: 'मुख्य नेविगेशन',
      mobileLabel: 'मोबाइल नेविगेशन',
      languageSelectorLabel: 'भाषा चुनें',
      openMenu: 'नेविगेशन मेनू खोलें',
      closeMenu: 'नेविगेशन मेनू बंद करें',
      scanner: 'स्कैनर',
      howItWorks: 'कैसे काम करता है',
      safetyTips: 'सुरक्षा सुझाव',
      startScan: 'स्कैन शुरू करें',
    },
    hero: {
      headline: 'UPI PIN डालने से पहले स्कैम को रोकें।',
      subtitle:
        'पैसे कटने से पहले संदिग्ध लिंक, SMS, कॉल स्क्रिप्ट और UPI QR कोड की जांच करें।',
      readinessLabel: 'जांच स्थिति',
      readinessStrip: [
        'UPI इंटेंट तैयार',
        'फ़िशिंग नियम जांच',
        '1930 सहायता मार्गदर्शन',
      ],
    },
    engine: {
      online: 'इंजन ऑनलाइन',
      onlineRight: 'FASTAPI · लोकल',
      offline: 'बैकएंड ऑफ़लाइन',
      offlineRight: 'पोर्ट 8000 चालू करें',
      checking: 'इंजन जांच जारी',
      checkingRight: 'लोकल प्री-चेक',
      recheckTitle: 'बैकएंड स्थिति फिर से जांचें',
    },
    scanner: {
      tablistLabel: 'स्कैम जांच मोड',
      tabs: [
        { id: 'url', num: '01', label: 'URL स्कैनर' },
        { id: 'message', num: '02', label: 'संदेश / कॉल' },
        { id: 'qr', num: '03', label: 'UPI व QR कोड' },
      ],
      urlPlaceholder: 'https://suspicious-link.example/verify-kyc',
      urlButton: 'URL जांचें',
      urlEmptyError: 'जांच के लिए पहले कोई लिंक दर्ज करें।',
      msgPlaceholder:
        'संदिग्ध SMS, WhatsApp संदेश या डिजिटल अरेस्ट कॉल स्क्रिप्ट यहाँ पेस्ट करें...',
      msgMetaHint: 'SMS / WhatsApp / कॉल स्क्रिप्ट',
      msgCharCount: (count) => `${count} अक्षर`,
      msgButton: 'संदेश जांचें',
      msgEmptyError: 'जांच के लिए पहले संदेश या कॉल स्क्रिप्ट पेस्ट करें।',
      qrTitle: 'UPI QR स्क्रीनशॉट यहाँ छोड़ें या चुनने के लिए क्लिक करें',
      qrHint: 'PNG, JPG, या WEBP — अधिकतम 5 MB',
      qrLocalNote: 'ब्राउज़र में स्थानीय रूप से डिकोड',
      qrUploadAria: 'UPI QR कोड इमेज अपलोड करें',
      qrDecoding: 'QR इमेज स्थानीय रूप से पढ़ी जा रही है...',
      qrDecodingButton: 'QR पढ़ा जा रहा है...',
      qrPasteLabel: 'या सीधे upi://pay?... URI या VPA पेस्ट करें',
      qrPastePlaceholder:
        'upi://pay?pa=merchant@okaxis&pn=Store&am=500&tn=Order',
      qrButton: 'UPI जांचें',
      qrEmptyError:
        'जांच से पहले UPI QR इमेज अपलोड करें या upi://pay?... स्ट्रिंग पेस्ट करें।',
      qrUndecodedError:
        'QR स्ट्रिंग पढ़ी नहीं जा सकी। साफ़ QR इमेज अपलोड करें या upi://pay?... URI पेस्ट करें।',
      qrNoCodeFound:
        'इस इमेज में कोई पठनीय QR कोड नहीं मिला। साफ़ क्रॉप चुनें या नीचे upi://pay?... स्ट्रिंग पेस्ट करें।',
      qrCanvasError: 'QR डिकोड करने के लिए ब्राउज़र कैनवास उपलब्ध नहीं है।',
      qrLoadError: 'चुनी गई इमेज फ़ाइल लोड नहीं हो सकी।',
      qrTypeError: 'अमान्य फ़ाइल प्रकार। कृपया PNG, JPG, या WEBP इमेज चुनें।',
      qrSizeError: 'फ़ाइल 5 MB से बड़ी है। कृपया छोटा स्क्रीनशॉट चुनें।',
      qrClear: 'हटाएं',
      qrPreviewAlt: (name) => `${name} का पूर्वावलोकन`,
      samplesLabel: 'उदाहरण चुनें',
      sampleLabels: {
        'fake-sbi-kyc': 'नकली SBI KYC',
        'digital-arrest': 'डिजिटल अरेस्ट स्क्रिप्ट',
        'lookalike-url': 'नकली बैंक URL',
        'genuine-otp': 'असली बैंक OTP',
      },
      analyzing: 'जांच जारी है...',
      genericScanError: 'जांच पूरी नहीं हो सकी। कृपया फिर प्रयास करें।',
      networkError:
        'https://kavach-ai-i4yy.onrender.com पर Kavach AI बैकएंड से संपर्क नहीं हो सका। FastAPI सर्वर चालू करें और पुनः प्रयास करें।',
    },
    result: {
      regionLabel: 'स्कैन विश्लेषण परिणाम',
      levels: {
        Low: 'कम जोखिम',
        Medium: 'मध्यम जोखिम',
        High: 'उच्च जोखिम',
      },
      redFlags: 'मिले खतरे के संकेत',
      checksPassed: 'सफल जांचें',
      recommendedActions: 'सुझाए गए कदम',
      copyHelpline: '1930 हेल्पलाइन कॉपी करें',
      copiedHelpline: '1930 कॉपी हुआ',
      analyzed: 'जांच समय',
      fields: {
        scheme: 'स्कीम',
        parsedHost: 'पार्स किया गया होस्ट',
        pa: 'प्राप्तकर्ता VPA (pa)',
        pn: 'प्राप्तकर्ता नाम (pn)',
        am: 'राशि (am)',
        mc: 'मर्चेंट कोड (mc)',
        tn: 'टिप्पणी (tn)',
        pinAction: 'PIN प्रभाव',
        manualEntry: 'मैनुअल राशि',
        notProvided: 'उपलब्ध नहीं',
        debitDefault: 'DEBIT (राशि कटेगी)',
      },
    },
    howItWorks: {
      eyebrow: 'प्रक्रिया',
      title: 'जल्दबाजी के पलों में सही निर्णय के लिए।',
      steps: [
        {
          num: '01',
          title: 'नियम और QR निरीक्षण',
          description:
            'किसी भी भुगतान से पहले डोमेन, रीडायरेक्ट पैटर्न, UPI कलेक्ट URI और मर्चेंट विवरण की स्थानीय जांच करता है।',
        },
        {
          num: '02',
          title: 'AI संदर्भ जांच',
          description:
            'भारतीय पेमेंट फ्रॉड में इस्तेमाल होने वाले दबाव, नकली पहचान और डिजिटल अरेस्ट भाषा को परखता है।',
        },
        {
          num: '03',
          title: 'स्पष्ट सुरक्षा निर्देश',
          description:
            'अंग्रेज़ी, हिंदी या मराठी में सरल अगले कदम देता है ताकि आप सही समय पर रुक सकें, जांच सकें या रिपोर्ट कर सकें।',
        },
      ],
    },
    safety: {
      label: 'सुरक्षा सुझाव',
      tips: [
        {
          id: 'pin',
          title: 'पैसे लेने के लिए UPI PIN की जरूरत नहीं होती',
          body: 'रिफंड या इनाम के नाम पर कोई QR स्कैन करने या PIN डालने को कहे, तो तुरंत मना कर दें।',
        },
        {
          id: 'arrest',
          title: 'डिजिटल अरेस्ट कॉल नकली होते हैं',
          body: 'पुलिस, CBI या अदालत कभी वीडियो कॉल पर पूछताछ नहीं करती और न ही वेरिफिकेशन के पैसे मांगती है।',
        },
        {
          id: 'report',
          title: 'धोखाधड़ी की तुरंत सूचना दें',
          body: 'स्क्रीनशॉट सुरक्षित रखें और पैसे कटने पर तुरंत साइबर क्राइम हेल्पलाइन 1930 या cybercrime.gov.in पर रिपोर्ट करें।',
        },
      ],
    },
    disclaimer:
      'Kavach AI जोखिम का AI-सहायता प्राप्त मार्गदर्शन देता है, यह 100% गारंटी नहीं है। अपना UPI PIN या OTP किसी के साथ साझा न करें।',
    stats: {
      eyebrow: 'लाइव गतिविधि',
      totalScans: 'कुल स्कैन',
      highRiskCaught: 'उच्च जोखिम पकड़े',
      communityReports: 'कम्युनिटी रिपोर्ट',
      blocklistDomains: 'ब्लॉक किए गए URL',
      syncLiveBtn: 'लाइव थ्रेट DB सिंक करें',
      syncingBtn: 'सिंक जारी...',
      syncFeedbackOk: (added, total) =>
        `+${added.toLocaleString()} नए रिकॉर्ड सिंक हुए (कुल ${total.toLocaleString()} ब्लॉक)।`,
      syncFeedbackUpToDate: (total) =>
        `थ्रेट DB अपडेट है (${total.toLocaleString()} ब्लॉक रिकॉर्ड सक्रिय)।`,
      syncFeedbackOffline: (total) =>
        `ऑफ़लाइन/सीमित — ${total.toLocaleString()} लोकल रिकॉर्ड सक्रिय।`,
      viewLog: 'थ्रेट लॉग देखें',
      offline: 'आंकड़े उपलब्ध नहीं',
    },
    report: {
      button: 'इस स्कैम की रिपोर्ट करें',
      title: 'स्कैम संकेतक रिपोर्ट करें',
      subtitle:
        'इसे लोकल SQLite थ्रेट डेटाबेस में जोड़ा जाता है ताकि भविष्य के स्कैन तुरंत चेतावनी दे सकें।',
      typeLabel: 'संकेतक प्रकार',
      valueLabel: 'संकेतक मान',
      categoryLabel: 'श्रेणी',
      notesLabel: 'टिप्पणी (वैकल्पिक)',
      notesPlaceholder: 'संक्षिप्त विवरण (जैसे: नकली SBI KYC संदेश)',
      submit: 'रिपोर्ट दर्ज करें',
      submitting: 'सहेज रहे हैं...',
      cancel: 'रद्द करें',
      emptyValue: 'रिपोर्ट के लिए URL, डोमेन, UPI ID या फ़ोन नंबर दर्ज करें।',
      success: (count) =>
        `लोकल थ्रेट डेटाबेस में सहेजा गया (कुल रिपोर्ट: ${count})।`,
      error: 'रिपोर्ट सहेजी नहीं जा सकी। सुनिश्चित करें कि बैकएंड चालू है।',
      types: {
        url: 'URL',
        domain: 'डोमेन',
        upi: 'UPI ID / URI',
        phone: 'फ़ोन',
      },
      categories: {
        phishing: 'फ़िशिंग',
        kyc_scam: 'KYC स्कैम',
        digital_arrest: 'डिजिटल अरेस्ट',
        fake_qr: 'नकली QR',
      },
    },
    log: {
      eyebrow: 'थ्रेट इंटेलिजेंस',
      title: 'हाल के स्कैन और कम्युनिटी रिपोर्ट',
      refresh: 'रिफ्रेश',
      syncFeeds: 'फ़ीड सिंक करें',
      syncing: 'सिंक हो रहा है...',
      tabScans: '01 हाल के स्कैन',
      tabReports: '02 कम्युनिटी रिपोर्ट',
      emptyScans: 'अभी तक कोई स्कैन दर्ज नहीं है। लॉग भरने के लिए ऊपर पहली जांच करें।',
      emptyReports:
        'अभी तक कोई कम्युनिटी संकेतक रिपोर्ट नहीं हुआ है। जोड़ने के लिए किसी संदिग्ध परिणाम को रिपोर्ट करें।',
      offline: 'बैकएंड ऑफ़लाइन है — लाइव SQLite लॉग देखने के लिए पोर्ट 8000 पर FastAPI चालू करें।',
      syncSuccess: (count, total) =>
        `${count} डोमेन सिंक हुए (ब्लॉकलिस्ट में कुल ${total})।`,
      syncDegraded: (total) =>
        `फ़ीड ऑफ़लाइन या सीमित — मौजूदा ${total} ब्लॉकलिस्ट डोमेन सुरक्षित रखे गए।`,
      syncError: 'फ़ीड सिंक विफल — लोकल स्कैन सामान्य रूप से चलते रहेंगे।',
      cols: {
        type: 'प्रकार',
        input: 'इनपुट',
        score: 'स्कोर',
        engine: 'इंजन',
        time: 'समय',
        category: 'श्रेणी',
        reports: 'रिपोर्ट',
        lastSeen: 'अंतिम रिपोर्ट',
      },
    },
  },

  MR: {
    meta: {
      title: 'Kavach AI — UPI PIN टाकण्यापूर्वीच स्कॅम थांबवा',
      description:
        'पैसे खात्यातून जाण्यापूर्वी संशयास्पद लिंक, SMS, कॉल स्क्रिप्ट आणि UPI QR कोड तपासा.',
    },
    nav: {
      brand: 'KAVACH AI',
      primaryLabel: 'मुख्य नेव्हिगेशन',
      mobileLabel: 'मोबाईल नेव्हिगेशन',
      languageSelectorLabel: 'भाषा निवडा',
      openMenu: 'नेव्हिगेशन मेनू उघडा',
      closeMenu: 'नेव्हिगेशन मेनू बंद करा',
      scanner: 'स्कॅनर',
      howItWorks: 'कसे कार्य करते',
      safetyTips: 'सुरक्षा टिप्स',
      startScan: 'स्कॅन सुरू करा',
    },
    hero: {
      headline: 'UPI PIN टाकण्यापूर्वीच स्कॅम थांबवा.',
      subtitle:
        'पैसे खात्यातून जाण्यापूर्वी संशयास्पद लिंक, SMS, कॉल स्क्रिप्ट आणि UPI QR कोड तपासा.',
      readinessLabel: 'तपासणी स्थिती',
      readinessStrip: [
        'UPI इंटेंट तयार',
        'फिशिंग नियम तपासणी',
        '1930 मदत मार्गदर्शन',
      ],
    },
    engine: {
      online: 'इंजिन ऑनलाइन',
      onlineRight: 'FASTAPI · लोकल',
      offline: 'बॅकएंड ऑफलाइन',
      offlineRight: 'पोर्ट 8000 सुरू करा',
      checking: 'इंजिन तपासणी सुरू',
      checkingRight: 'लोकल प्री-चेक',
      recheckTitle: 'बॅकएंड स्थिती पुन्हा तपासा',
    },
    scanner: {
      tablistLabel: 'स्कॅम तपासणी मोड',
      tabs: [
        { id: 'url', num: '01', label: 'URL स्कॅनर' },
        { id: 'message', num: '02', label: 'संदेश / कॉल' },
        { id: 'qr', num: '03', label: 'UPI आणि QR कोड' },
      ],
      urlPlaceholder: 'https://suspicious-link.example/verify-kyc',
      urlButton: 'URL तपासा',
      urlEmptyError: 'तपासणीपूर्वी कृपया लिंक प्रविष्ट करा.',
      msgPlaceholder:
        'संशयास्पद SMS, WhatsApp संदेश किंवा डिजिटल अरेस्ट कॉल मजकूर येथे पेस्ट करा...',
      msgMetaHint: 'SMS / WhatsApp / कॉल मजकूर',
      msgCharCount: (count) => `${count} अक्षरे`,
      msgButton: 'संदेश तपासा',
      msgEmptyError: 'तपासणीपूर्वी कृपया संदेश किंवा कॉल मजकूर पेस्ट करा.',
      qrTitle: 'UPI QR स्क्रीनशॉट येथे ड्रॉप करा किंवा निवडण्यासाठी क्लिक करा',
      qrHint: 'PNG, JPG, किंवा WEBP — कमाल 5 MB',
      qrLocalNote: 'ब्राउझरमध्ये स्थानिकरीत्या डिकोड',
      qrUploadAria: 'UPI QR कोड इमेज अपलोड करा',
      qrDecoding: 'QR इमेज स्थानिकरीत्या वाचली जात आहे...',
      qrDecodingButton: 'QR वाचत आहे...',
      qrPasteLabel: 'किंवा थेट upi://pay?... URI किंवा VPA पेस्ट करा',
      qrPastePlaceholder:
        'upi://pay?pa=merchant@okaxis&pn=Store&am=500&tn=Order',
      qrButton: 'UPI तपासा',
      qrEmptyError:
        'तपासणीपूर्वी UPI QR इमेज अपलोड करा किंवा upi://pay?... स्ट्रिंग पेस्ट करा.',
      qrUndecodedError:
        'QR स्ट्रिंग वाचता आली नाही. स्पष्ट QR इमेज अपलोड करा किंवा upi://pay?... URI पेस्ट करा.',
      qrNoCodeFound:
        'या इमेजमध्ये वाचता येणारा QR कोड आढळला नाही. स्पष्ट क्रॉप वापरा किंवा खाली upi://pay?... स्ट्रिंग पेस्ट करा.',
      qrCanvasError: 'QR डिकोड करण्यासाठी ब्राउझर कॅनव्हास उपलब्ध नाही.',
      qrLoadError: 'निवडलेली इमेज फाइल लोड करता आली नाही.',
      qrTypeError:
        'अवैध फाइल प्रकार. कृपया PNG, JPG, किंवा WEBP इमेज निवडा.',
      qrSizeError: 'फाइल 5 MB पेक्षा मोठी आहे. कृपया लहान स्क्रीनशॉट निवडा.',
      qrClear: 'काढा',
      qrPreviewAlt: (name) => `${name} चे पूर्वावलोकन`,
      samplesLabel: 'नमुना निवडा',
      sampleLabels: {
        'fake-sbi-kyc': 'बनावट SBI KYC',
        'digital-arrest': 'डिजिटल अरेस्ट स्क्रिप्ट',
        'lookalike-url': 'बनावट बँक URL',
        'genuine-otp': 'खरा बँक OTP',
      },
      analyzing: 'तपासणी सुरू आहे...',
      genericScanError: 'तपासणी पूर्ण करता आली नाही. कृपया पुन्हा प्रयत्न करा.',
      networkError:
        'https://kavach-ai-i4yy.onrender.com वरील Kavach AI बॅकएंडशी संपर्क होऊ शकला नाही. FastAPI सर्व्हर सुरू करा आणि पुन्हा प्रयत्न करा.',
    },
    result: {
      regionLabel: 'स्कॅन विश्लेषण निकाल',
      levels: {
        Low: 'कमी धोका',
        Medium: 'मध्यम धोका',
        High: 'उच्च धोका',
      },
      redFlags: 'आढळलेले धोक्याचे संकेत',
      checksPassed: 'यशस्वी तपासण्या',
      recommendedActions: 'शिफारस केलेल्या कृती',
      copyHelpline: '1930 हेल्पलाइन कॉपी करा',
      copiedHelpline: '1930 कॉपी झाले',
      analyzed: 'तपासणी वेळ',
      fields: {
        scheme: 'स्कीम',
        parsedHost: 'पार्स केलेला होस्ट',
        pa: 'प्राप्तकर्ता VPA (pa)',
        pn: 'प्राप्तकर्ता नाव (pn)',
        am: 'रक्कम (am)',
        mc: 'मर्चेंट कोड (mc)',
        tn: 'टीप (tn)',
        pinAction: 'PIN परिणाम',
        manualEntry: 'मॅन्युअल रक्कम',
        notProvided: 'उपलब्ध नाही',
        debitDefault: 'DEBIT (पैसे वजा होतील)',
      },
    },
    howItWorks: {
      eyebrow: 'प्रक्रिया',
      title: 'घाईच्या क्षणी सुरक्षित निर्णय घेण्यासाठी.',
      steps: [
        {
          num: '01',
          title: 'नियम व QR तपासणी',
          description:
            'कोणतीही कृती करण्यापूर्वी डोमेन, रीडायरेक्ट पॅटर्न, UPI कलेक्ट URI आणि मर्चेंट तपशील स्थानिकरीत्या तपासतो.',
        },
        {
          num: '02',
          title: 'AI संदर्भ तपासणी',
          description:
            'भारतीय पेमेंट फसवणुकीतील दबावाची भाषा, तोतयागिरी आणि डिजिटल अरेस्ट स्क्रिप्ट ओळखतो.',
        },
        {
          num: '03',
          title: 'स्पष्ट सुरक्षा सूचना',
          description:
            'इंग्रजी, हिंदी किंवा मराठीत सोप्या सूचना देतो जेणेकरून तुम्ही वेळीच थांबू, तपासू किंवा तक्रार करू शकता.',
        },
      ],
    },
    safety: {
      label: 'सुरक्षा टिप्स',
      tips: [
        {
          id: 'pin',
          title: 'पैसे मिळवण्यासाठी UPI PIN लागत नाही',
          body: 'रिफंड किंवा बक्षिसाच्या नावाखाली कोणी QR स्कॅन करण्यास किंवा PIN टाकण्यास सांगितल्यास तात्काळ नकार द्या.',
        },
        {
          id: 'arrest',
          title: 'डिजिटल अरेस्ट कॉल बनावट असतात',
          body: 'पोलीस, CBI किंवा न्यायालये कधीही व्हिडिओ कॉलवर चौकशी करत नाहीत किंवा पैसे मागत नाहीत.',
        },
        {
          id: 'report',
          title: 'फसवणुकीची तात्काळ तक्रार करा',
          body: 'स्क्रीनशॉट जतन करा आणि पैसे गेल्यास त्वरित सायबर क्राईम हेल्पलाइन 1930 किंवा cybercrime.gov.in वर संपर्क साधा.',
        },
      ],
    },
    disclaimer:
      'Kavach AI जोखमीबाबत AI-सहाय्यित मार्गदर्शन देते, ही 100% हमी नाही. तुमचा UPI PIN किंवा OTP कोणाशीही शेअर करू नका.',
    stats: {
      eyebrow: 'थेट घडामोडी',
      totalScans: 'एकूण स्कॅन',
      highRiskCaught: 'उच्च धोके पकडले',
      communityReports: 'कम्युनिटी रिपोर्ट',
      blocklistDomains: 'ब्लॉक केलेले URL',
      syncLiveBtn: 'लाइव्ह थ्रेट DB सिंक करा',
      syncingBtn: 'सिंक सुरू...',
      syncFeedbackOk: (added, total) =>
        `+${added.toLocaleString()} नवीन नोंदी सिंक झाल्या (एकूण ${total.toLocaleString()} ब्लॉक).`,
      syncFeedbackUpToDate: (total) =>
        `थ्रेट DB अद्ययावत आहे (${total.toLocaleString()} ब्लॉक नोंदी सक्रिय).`,
      syncFeedbackOffline: (total) =>
        `ऑफलाइन/मर्यादित — ${total.toLocaleString()} स्थानिक नोंदी सक्रिय.`,
      viewLog: 'थ्रेट लॉग पहा',
      offline: 'आकडेवारी उपलब्ध नाही',
    },
    report: {
      button: 'या स्कॅमची तक्रार करा',
      title: 'स्कॅम संकेतक रिपोर्ट करा',
      subtitle:
        'हा संकेतक लोकल SQLite थ्रेट डेटाबेसमध्ये जोडला जातो जेणेकरून पुढील स्कॅनमध्ये त्वरित इशारा मिळेल.',
      typeLabel: 'संकेतक प्रकार',
      valueLabel: 'संकेतक मूल्य',
      categoryLabel: 'प्रकार (वर्ग)',
      notesLabel: 'टीप (ऐच्छिक)',
      notesPlaceholder: 'थोडक्यात माहिती (उदा. बनावट SBI KYC संदेश)',
      submit: 'रिपोर्ट सबमिट करा',
      submitting: 'जतन करत आहे...',
      cancel: 'रद्द करा',
      emptyValue: 'तक्रारीसाठी URL, डोमेन, UPI ID किंवा फोन नंबर प्रविष्ट करा.',
      success: (count) =>
        `लोकल थ्रेट डेटाबेसमध्ये जतन झाले (एकूण रिपोर्ट: ${count}).`,
      error: 'रिपोर्ट जतन करता आली नाही. बॅकएंड सुरू असल्याची खात्री करा.',
      types: {
        url: 'URL',
        domain: 'डोमेन',
        upi: 'UPI ID / URI',
        phone: 'फोन',
      },
      categories: {
        phishing: 'फिशिंग',
        kyc_scam: 'KYC स्कॅम',
        digital_arrest: 'डिजिटल अरेस्ट',
        fake_qr: 'बनावट QR',
      },
    },
    log: {
      eyebrow: 'थ्रेट इंटेलिजन्स',
      title: 'अलीकडील स्कॅन आणि कम्युनिटी रिपोर्ट',
      refresh: 'रिफ्रेश',
      syncFeeds: 'फीड सिंक करा',
      syncing: 'सिंक सुरू आहे...',
      tabScans: '01 अलीकडील स्कॅन',
      tabReports: '02 कम्युनिटी रिपोर्ट',
      emptyScans: 'अजून कोणताही स्कॅन नोंदलेला नाही. लॉग भरण्यासाठी वर पहिली तपासणी करा.',
      emptyReports:
        'अजून कोणतेही कम्युनिटी संकेतक रिपोर्ट झालेले नाहीत. जोडण्यासाठी मध्यम/उच्च धोक्याचा निकाल रिपोर्ट करा.',
      offline: 'बॅकएंड ऑफलाइन आहे — थेट SQLite लॉग पाहण्यासाठी पोर्ट 8000 वर FastAPI सुरू करा.',
      syncSuccess: (count, total) =>
        `${count} डोमेन सिंक झाले (ब्लॉकलिस्टमध्ये एकूण ${total}).`,
      syncDegraded: (total) =>
        `फीड ऑफलाइन किंवा मर्यादित — विद्यमान ${total} ब्लॉकलिस्ट डोमेन कायम ठेवले.`,
      syncError: 'फीड सिंक अयशस्वी — स्थानिक स्कॅन सुरूच राहतील.',
      cols: {
        type: 'प्रकार',
        input: 'इनपुट',
        score: 'स्कोर',
        engine: 'इंजिन',
        time: 'वेळ',
        category: 'वर्ग',
        reports: 'रिपोर्ट',
        lastSeen: 'शेवटचा रिपोर्ट',
      },
    },
  },
};

export function getInitialLanguage() {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored && SUPPORTED_LANGUAGES.includes(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  return DEFAULT_LANGUAGE;
}

export function persistLanguage(language) {
  if (typeof window === 'undefined') return;
  try {
    if (SUPPORTED_LANGUAGES.includes(language)) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
}

export function getSamplesForLanguage(language) {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.EN;
  return Object.entries(SAMPLE_PAYLOADS).map(([id, meta]) => ({
    id,
    tab: meta.tab,
    value: meta.value,
    label: dict.scanner.sampleLabels[id] || id,
  }));
}
