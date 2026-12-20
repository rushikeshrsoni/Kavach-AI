from typing import Dict, List

DEFAULT_LANG = "EN"


def normalize_language(language: str | None) -> str:
    if not language:
        return DEFAULT_LANG
    code = language.strip().upper()
    return code if code in ("EN", "HI", "MR") else DEFAULT_LANG


def clamp_score(score: int) -> int:
    return max(0, min(100, int(score)))


def score_to_level(score: int) -> str:
    if score >= 60:
        return "High"
    if score >= 30:
        return "Medium"
    return "Low"


# Shared base action strings by risk category
ACTIONS: Dict[str, Dict[str, List[str]]] = {
    "url": {
        "High": {
            "EN": [
                "Do not open the link, enter credentials, or submit KYC/card details.",
                "Navigate directly to your bank's official app or typed domain instead.",
                "If you already entered details, block your card/UPI immediately and call 1930.",
            ],
            "HI": [
                "इस लिंक को न खोलें और न ही लॉगिन, OTP या KYC विवरण दर्ज करें।",
                "सीधे अपने बैंक के आधिकारिक ऐप या टाइप की गई वेबसाइट का उपयोग करें।",
                "यदि जानकारी दर्ज कर दी है, तो तुरंत कार्ड/UPI ब्लॉक करें और 1930 पर कॉल करें।",
            ],
            "MR": [
                "ही लिंक उघडू नका आणि लॉगिन, OTP किंवा KYC तपशील देऊ नका.",
                "थेट तुमच्या बँकेचे अधिकृत अॅप किंवा वेबसाइट वापरा.",
                "तपशील दिल्यास तात्काळ कार्ड/UPI ब्लॉक करा आणि 1930 वर कॉल करा.",
            ],
        },
        "Medium": {
            "EN": [
                "Verify the sender and domain independently before clicking.",
                "Do not enter OTP, UPI PIN, or net-banking passwords from this link.",
                "Check the official bank website or branch helpline to confirm.",
            ],
            "HI": [
                "क्लिक करने से पहले भेजने वाले और डोमेन की स्वतंत्र रूप से पुष्टि करें।",
                "इस लिंक पर OTP, UPI PIN या नेट-बैंकिंग पासवर्ड दर्ज न करें।",
                "पुष्टि के लिए बैंक की आधिकारिक वेबसाइट या हेल्पलाइन पर संपर्क करें।",
            ],
            "MR": [
                "क्लिक करण्यापूर्वी पाठवणारा आणि डोमेन स्वतंत्रपणे तपासा.",
                "या लिंकवर OTP, UPI PIN किंवा नेट-बँकिंग पासवर्ड टाकू नका.",
                "खात्रीसाठी बँकेच्या अधिकृत वेबसाइटवर किंवा हेल्पलाइनवर संपर्क साधा.",
            ],
        },
        "Low": {
            "EN": [
                "No strong phishing indicators detected, though always verify the address bar.",
                "Avoid entering sensitive credentials if you did not request this link.",
            ],
            "HI": [
                "कोई बड़े फ़िशिंग संकेत नहीं मिले, फिर भी एड्रेस बार की जांच जरूर करें।",
                "यदि आपने यह लिंक नहीं मांगा है, तो संवेदनशील जानकारी दर्ज न करें।",
            ],
            "MR": [
                "मोठे फिशिंग संकेत आढळले नाहीत, तरीही अॅड्रेस बार नक्की तपासा.",
                "तुम्ही ही लिंक मागितली नसल्यास संवेदनशील माहिती भरू नका.",
            ],
        },
    },
    "message": {
        "High": {
            "EN": [
                "Do not reply, call back listed numbers, click links, or transfer money.",
                "Disconnect immediately if told to stay on a video call for 'digital arrest'.",
                "Report the message/number to Cyber Crime Helpline 1930 or cybercrime.gov.in.",
            ],
            "HI": [
                "जवाब न दें, दिए गए नंबर पर कॉल न करें, लिंक न खोलें और पैसे ट्रांसफर न करें।",
                "'डिजिटल अरेस्ट' के नाम पर वीडियो कॉल पर रहने को कहा जाए तो तुरंत कॉल काट दें।",
                "संदेश/नंबर की रिपोर्ट 1930 हेल्पलाइन या cybercrime.gov.in पर करें।",
            ],
            "MR": [
                "उत्तर देऊ नका, दिलेल्या नंबरवर कॉल करू नका, लिंक उघडू नका आणि पैसे पाठवू नका.",
                "'डिजिटल अरेस्ट' साठी व्हिडिओ कॉलवर राहण्यास सांगितल्यास तात्काळ कॉल कट करा.",
                "याची तक्रार 1930 हेल्पलाइन किंवा cybercrime.gov.in वर करा.",
            ],
        },
        "Medium": {
            "EN": [
                "Pause and verify independently using your bank's official app or helpline.",
                "Never share OTP, UPI PIN, CVV, or install remote-access apps.",
                "Keep a screenshot if the sender keeps pressuring you.",
            ],
            "HI": [
                "रुकें और अपने बैंक के आधिकारिक ऐप या हेल्पलाइन से स्वतंत्र रूप से पुष्टि करें।",
                "कभी भी OTP, UPI PIN, CVV साझा न करें और रिमोट-एक्सेस ऐप इंस्टॉल न करें।",
                "दबाव जारी रहने पर स्क्रीनशॉट सुरक्षित रखें।",
            ],
            "MR": [
                "थांबा आणि बँकेच्या अधिकृत अॅप किंवा हेल्पलाइनद्वारे स्वतंत्रपणे खात्री करा.",
                "कधीही OTP, UPI PIN, CVV शेअर करू नका किंवा रिमोट-अॅक्सेस अॅप इंस्टॉल करू नका.",
                "दबाव कायम राहिल्यास स्क्रीनशॉट जतन करून ठेवा.",
            ],
        },
        "Low": {
            "EN": [
                "Message matches standard alert patterns with no high-risk scam triggers.",
                "Still never share your OTP or UPI PIN with anyone claiming to be from a bank.",
            ],
            "HI": [
                "संदेश सामान्य अलर्ट जैसा है और इसमें उच्च जोखिम के संकेत नहीं मिले।",
                "फिर भी बैंक अधिकारी बताकर मांगने पर भी OTP या UPI PIN किसी को न बताएं।",
            ],
            "MR": [
                "हा संदेश सामान्य अलर्टसारखा आहे; यात उच्च धोक्याचे संकेत आढळले नाहीत.",
                "तरीही बँक अधिकारी म्हणून कोणी मागितल्यास OTP किंवा UPI PIN शेअर करू नका.",
            ],
        },
    },
    "upi": {
        "High": {
            "EN": [
                "Cancel immediately — entering your UPI PIN will DEBIT money from your account.",
                "Remember: receiving a refund, cashback, or prize NEVER requires a UPI PIN.",
                "Block/report the VPA in your UPI app and call 1930 if money was debited.",
            ],
            "HI": [
                "तुरंत रद्द करें — UPI PIN डालने से आपके खाते से पैसे कट जाएंगे (DEBIT)।",
                "याद रखें: रिफंड, कैशबैक या इनाम प्राप्त करने के लिए कभी UPI PIN नहीं लगता।",
                "इस VPA को UPI ऐप में ब्लॉक/रिपोर्ट करें; पैसे कटने पर 1930 पर कॉल करें।",
            ],
            "MR": [
                "तात्काळ रद्द करा — UPI PIN टाकल्यास तुमच्या खात्यातून पैसे वजा (DEBIT) होतील.",
                "लक्षात ठेवा: रिफंड, कॅशबॅक किंवा बक्षीस मिळवण्यासाठी कधीही UPI PIN लागत नाही.",
                "या VPA ला UPI अॅपमध्ये ब्लॉक/रिपोर्ट करा; पैसे गेल्यास 1930 वर कॉल करा.",
            ],
        },
        "Medium": {
            "EN": [
                "Double-check the exact payee name and VPA before approving.",
                "Entering your UPI PIN will DEBIT funds — cancel if you expected to receive money.",
                "Confirm the amount matches what you agreed to pay.",
            ],
            "HI": [
                "स्वीकार करने से पहले भुगतान पाने वाले का नाम और VPA अच्छी तरह जांच लें।",
                "UPI PIN डालने से पैसे कटेंगे — यदि आपको पैसे लेने थे तो तुरंत रद्द करें।",
                "सुनिश्चित करें कि राशि आपके तय किए गए भुगतान के बराबर है।",
            ],
            "MR": [
                "मंजूर करण्यापूर्वी प्राप्तकर्त्याचे नाव आणि VPA नीट तपासा.",
                "UPI PIN टाकल्यास पैसे वजा होतील — पैसे घ्यायचे असल्यास तात्काळ रद्द करा.",
                "रक्कम तुम्ही ठरवल्याप्रमाणे आहे का याची खात्री करा.",
            ],
        },
        "Low": {
            "EN": [
                "Confirm the payee name displayed in your UPI app matches the merchant in front of you.",
                "Remember: entering your UPI PIN always authorizes an outgoing payment (DEBIT).",
            ],
            "HI": [
                "पुष्टि करें कि UPI ऐप में दिख रहा नाम आपके सामने मौजूद मर्चेंट से मेल खाता है।",
                "ध्यान दें: UPI PIN डालने का अर्थ हमेशा पैसे भेजना (DEBIT) होता है।",
            ],
            "MR": [
                "UPI अॅपमध्ये दिसणारे नाव तुमच्या समोरील मर्चेंटशी जुळते का याची खात्री करा.",
                "लक्षात ठेवा: UPI PIN टाकणे म्हणजे नेहमी पैसे पाठवणे (DEBIT) असते.",
            ],
        },
    },
}


def get_actions(category: str, level: str, language: str) -> List[str]:
    lang = normalize_language(language)
    return ACTIONS.get(category, ACTIONS["message"]).get(level, ACTIONS["message"]["Low"])[lang]

def localize_items(items: List[str], language: str) -> List[str]:
    lang = normalize_language(language)
    if lang == 'EN':
        return items
    out = []
    for item in items:
        t = item
        if t.startswith('Matched known fraud database (source: '):
            src = t.split('source: ', 1)[1].rstrip(')')
            t = f'ज्ञात फ्रॉड डेटाबेस से मेल खाया (स्रोत: {src})' if lang == 'HI' else f'ज्ञात फसवणूक डेटाबेसशी जुळले (स्रोत: {src})'
        elif t.startswith('Matched local threat database (reported '):
            cnt = t.split('reported ', 1)[1].split(' ', 1)[0]
            t = f'स्थानीय खतरा डेटाबेस से मेल खाया ({cnt} बार रिपोर्ट)' if lang == 'HI' else f'स्थानिक धोका डेटाबेसशी जुळले ({cnt} वेळा नोंद)'
        elif 'placeholder/non-official' in t:
            t = 'गैर-आधिकारिक .example प्लेसहोल्डर डोमेन है' if lang == 'HI' else 'अधिकृत नसलेला .example प्लेसहोल्डर डोमेन आहे'
        elif 'Possible lookalike domain impersonating ' in t:
            brand = t.split('impersonating ', 1)[1].split(' ', 1)[0].strip("'")
            t = f'{brand} जैसा दिखने वाला नकली डोमेन हो सकता है' if lang == 'HI' else f'{brand} सारखा भासणारा बनावट डोमेन असू शकतो'
        elif 'Multiple hyphens' in t:
            t = 'डोमेन में कई हाइफ़न हैं — सामान्य फ़िशिंग पैटर्न' if lang == 'HI' else 'डोमेनमध्ये अनेक हायफन आहेत — सामान्य फिशिंग पॅटर्न'
        elif 'Phishing-linked path/query keywords detected: ' in t:
            kw = t.split(': ', 1)[1]
            t = f'फ़िशिंग से जुड़े कीवर्ड मिले: {kw}' if lang == 'HI' else f'फिशिंगशी संबंधित कीवर्ड आढळले: {kw}'
        elif t == 'Uses HTTPS scheme':
            t = 'HTTPS स्कीम का उपयोग करता है' if lang == 'HI' else 'HTTPS स्कीम वापरते'
        elif 'No suspicious TLDs' in t:
            t = 'कोई संदिग्ध TLD, शॉर्टनर या नकल पैटर्न नहीं मिला' if lang == 'HI' else 'कोणताही संशयास्पद TLD, शॉर्टनर किंवा नक्कल पॅटर्न आढळला नाही'
        out.append(t)
    return out


_MSG_FLAG_MAP = {
    'digital arrest': {
        'HI': 'डिजिटल अरेस्ट / कानून प्रवर्तन की धमकी वाली भाषा मिली',
        'MR': 'डिजिटल अरेस्ट / कायदा अंमलबजावणीची धमकी देणारी भाषा आढळली',
    },
    'impersonation': {
        'HI': 'पुलिस, CBI, कस्टम्स, RBI या सरकारी एजेंसी का बहरूप',
        'MR': 'पोलिस, CBI, कस्टम्स, RBI किंवा सरकारी संस्थेची तोतयागिरी',
    },
    'urgency': {
        'HI': 'तत्काल कार्रवाई या गोपनीयता का दबाव',
        'MR': 'तात्काळ कारवाई किंवा गुप्ततेचा दबाव',
    },
    'otp': {
        'HI': 'OTP, PIN, KYC या बैंक विवरण मांगने का संकेत',
        'MR': 'OTP, PIN, KYC किंवा बँक तपशील मागण्याचा संकेत',
    },
    'upi': {
        'HI': 'संदिग्ध UPI भुगतान या कलेक्ट अनुरोध का संकेत',
        'MR': 'संशयास्पद UPI पेमेंट किंवा कलेक्ट विनंतीचा संकेत',
    },
}

_KW_LABEL = {
    'HI': 'फ़िशिंग से जुड़े कीवर्ड मिले',
    'MR': 'फिशिंगशी संबंधित कीवर्ड आढळले',
}

def localize_message_flag(text: str, lang: str) -> str:
    lang = (lang or 'EN').upper()
    if lang not in ('HI', 'MR') or not isinstance(text, str):
        return text
    low = text.lower()
    for key, mapping in _MSG_FLAG_MAP.items():
        if key in low:
            return mapping[lang]
    return text

def localize_url_flag(text: str, lang: str) -> str:
    lang = (lang or 'EN').upper()
    if lang not in ('HI', 'MR') or not isinstance(text, str):
        return text
    if 'claim' in text.lower() or 'reward' in text.lower() or 'कीवर्ड' in text or 'कीवर्ड्स' in text:
        prefix = _KW_LABEL[lang]
        if ':' in text:
            tail = text.split(':', 1)[1].strip()
            return f'{prefix}: {tail}'
        return prefix
    return text
