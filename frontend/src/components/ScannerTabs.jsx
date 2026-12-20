import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  Link2,
  MessageSquareText,
  QrCode,
  Upload,
  X,
  Loader2,
  AlertCircle,
  ArrowRight,
  Image as ImageIcon,
  RefreshCw,
} from 'lucide-react';
import { getSamplesForLanguage } from '../i18n/translations';
import { checkBackendHealth, scanMessage, scanUpi, scanUrl } from '../api/scanner';
import ResultCard from './ResultCard';

const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const TAB_ICONS = {
  url: Link2,
  message: MessageSquareText,
  qr: QrCode,
};

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function decodeQrImageFile(file, qrErrors) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          reject(new Error(qrErrors.canvas));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (code && code.data) {
          resolve(code.data.trim());
        } else {
          reject(new Error(qrErrors.noCode));
        }
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(qrErrors.load));
    };
    img.src = objectUrl;
  });
}

export default function ScannerTabs({ copy, language = 'EN', onDataChanged }) {
  const s = copy.scanner;
  const eng = copy.engine;
  const samples = getSamplesForLanguage(language);

  const [activeTab, setActiveTab] = useState('url');
  const [urlValue, setUrlValue] = useState('');
  const [messageValue, setMessageValue] = useState('');
  const [upiPayload, setUpiPayload] = useState('');
  const [qrFile, setQrFile] = useState(null);
  const [qrPreviewUrl, setQrPreviewUrl] = useState(null);
  const [isDecodingQr, setIsDecodingQr] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [error, setError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [resultTab, setResultTab] = useState(null);
  const [resultInput, setResultInput] = useState('');
  const [activeSampleId, setActiveSampleId] = useState(null);

  // Live backend health state: 'checking' | 'online' | 'offline'
  const [engineStatus, setEngineStatus] = useState('checking');

  const fileInputRef = useRef(null);
  const primaryInputRef = useRef(null);

  const verifyHealth = useCallback(async () => {
    setEngineStatus('checking');
    const ok = await checkBackendHealth();
    setEngineStatus(ok ? 'online' : 'offline');
  }, []);

  useEffect(() => {
    verifyHealth();
  }, [verifyHealth]);

  useEffect(() => {
    if (!qrFile) {
      setQrPreviewUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(qrFile);
    setQrPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [qrFile]);

  const clearFeedback = () => {
    setError('');
    setResult(null);
    setResultTab(null);
    setResultInput('');
  };

  const handleTabSwitch = (tabId) => {
    setActiveTab(tabId);
    setIsAnalyzing(false);
    setActiveSampleId(null);
    clearFeedback();
  };

  const validateAndAttachFile = async (file) => {
    clearFeedback();
    if (!file) return;
    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setError(s.qrTypeError);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(s.qrSizeError);
      return;
    }

    setQrFile(file);
    setUpiPayload('');
    setIsDecodingQr(true);
    try {
      const decoded = await decodeQrImageFile(file, {
        canvas: s.qrCanvasError,
        noCode: s.qrNoCodeFound,
        load: s.qrLoadError,
      });
      setUpiPayload(decoded);
    } catch (decodeErr) {
      setError(decodeErr?.message || s.qrNoCodeFound);
    } finally {
      setIsDecodingQr(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndAttachFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndAttachFile(file);
  };

  const handleClearFile = () => {
    setQrFile(null);
    setUpiPayload('');
    clearFeedback();
  };

  const handleSampleClick = (sample) => {
    setIsAnalyzing(false);
    clearFeedback();
    setActiveTab(sample.tab);
    setActiveSampleId(sample.id);

    if (sample.tab === 'url') {
      setUrlValue(sample.value);
    } else if (sample.tab === 'message') {
      setMessageValue(sample.value);
    } else if (sample.tab === 'qr') {
      setQrFile(null);
      setUpiPayload(sample.value);
    }

    window.requestAnimationFrame(() => {
      primaryInputRef.current?.focus({ preventScroll: true });
    });
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    clearFeedback();

    const requestTab = activeTab;
    let payloadToSend = '';

    if (activeTab === 'url') {
      payloadToSend = urlValue.trim();
      if (!payloadToSend) {
        setError(s.urlEmptyError);
        return;
      }
    } else if (activeTab === 'message') {
      payloadToSend = messageValue.trim();
      if (!payloadToSend) {
        setError(s.msgEmptyError);
        return;
      }
    } else {
      payloadToSend = upiPayload.trim();
      if (!payloadToSend) {
        setError(qrFile ? s.qrUndecodedError : s.qrEmptyError);
        return;
      }
    }

    setIsAnalyzing(true);
    try {
      let data;
      if (requestTab === 'url') {
        data = await scanUrl(payloadToSend, language);
      } else if (requestTab === 'message') {
        data = await scanMessage(payloadToSend, language);
      } else {
        data = await scanUpi(payloadToSend, language);
      }
      setEngineStatus('online');
      setResult(data);
      setResultTab(requestTab);
      setResultInput(payloadToSend);
      if (onDataChanged) onDataChanged();
    } catch (apiErr) {
      if (apiErr?.isNetworkError) {
        setEngineStatus('offline');
        setError(s.networkError);
      } else {
        setError(apiErr?.message || s.genericScanError);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const statusMeta =
    engineStatus === 'online'
      ? {
          dot: 'bg-emerald-400',
          label: eng.online,
          right: eng.onlineRight,
        }
      : engineStatus === 'offline'
        ? {
            dot: 'bg-rose-400',
            label: eng.offline,
            right: eng.offlineRight,
          }
        : {
            dot: 'bg-champagne/85',
            label: eng.checking,
            right: eng.checkingRight,
          };

  return (
    <div className="scanner-card-surface mx-auto w-full max-w-[760px] overflow-hidden rounded-2xl text-left">
      {/* Dynamic Top Status Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-hairline/80 bg-[#101013] px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.12em] sm:px-6">
        <button
          type="button"
          onClick={verifyHealth}
          title={eng.recheckTitle}
          className="inline-flex items-center gap-2 text-ink-muted transition-colors hover:text-ink-primary"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
          />
          <span>{statusMeta.label}</span>
          {engineStatus === 'offline' && (
            <RefreshCw className="h-3 w-3 text-ink-subtle" strokeWidth={1.75} />
          )}
        </button>
        <span className="text-ink-subtle">{statusMeta.right}</span>
      </div>

      {/* Tab Header */}
      <div
        role="tablist"
        aria-label={s.tablistLabel}
        className="flex border-b border-hairline bg-[#141417] px-2 sm:px-4"
      >
        {s.tabs.map((tab) => {
          const Icon = TAB_ICONS[tab.id];
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => handleTabSwitch(tab.id)}
              className={`relative flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-2.5 py-3.5 text-[12.5px] font-medium transition-colors duration-200 sm:flex-none sm:justify-start sm:px-4 sm:text-[13.5px] ${
                isActive
                  ? 'text-ink-primary'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              <Icon
                className={`hidden h-3.5 w-3.5 sm:block ${
                  isActive ? 'text-champagne' : 'text-ink-subtle'
                }`}
                strokeWidth={1.75}
              />
              <span
                className={`font-mono text-[11px] tracking-tight ${
                  isActive ? 'text-champagne' : 'text-ink-subtle'
                }`}
              >
                {tab.num}
              </span>
              <span>{tab.label}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-[-1px] h-[2px] rounded-full bg-champagne sm:inset-x-4"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Panel */}
      <form onSubmit={handleAnalyze} noValidate className="p-4 sm:p-6">
        {activeTab === 'url' && (
          <div
            role="tabpanel"
            id="panel-url"
            aria-labelledby="tab-url"
            className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-full sm:border sm:border-hairline sm:bg-obsidian/90 sm:p-1.5 sm:transition-colors sm:focus-within:border-hairline-hover"
          >
            <input
              ref={primaryInputRef}
              id="scanner-primary-input"
              type="url"
              value={urlValue}
              onChange={(e) => {
                setUrlValue(e.target.value);
                setActiveSampleId(null);
                if (error || result) clearFeedback();
              }}
              placeholder={s.urlPlaceholder}
              spellCheck={false}
              autoComplete="off"
              className="w-full flex-1 rounded-full border border-hairline bg-obsidian/90 px-4 py-3 font-mono text-[13px] text-ink-primary placeholder:text-ink-subtle focus:border-hairline-hover focus:outline-none sm:border-0 sm:bg-transparent sm:py-2"
            />
            <button
              type="submit"
              disabled={isAnalyzing}
              className="cta-crisp inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-70 sm:h-10"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B0B0D]" />
                  <span>{s.analyzing}</span>
                </>
              ) : (
                <>
                  <span>{s.urlButton}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#0B0B0D]" strokeWidth={2.2} />
                </>
              )}
            </button>
          </div>
        )}

        {activeTab === 'message' && (
          <div
            role="tabpanel"
            id="panel-message"
            aria-labelledby="tab-message"
            className="space-y-3"
          >
            <textarea
              ref={primaryInputRef}
              id="scanner-primary-input"
              rows={4}
              value={messageValue}
              onChange={(e) => {
                setMessageValue(e.target.value);
                setActiveSampleId(null);
                if (error || result) clearFeedback();
              }}
              placeholder={s.msgPlaceholder}
              className="w-full resize-none rounded-xl border border-hairline bg-obsidian/90 px-4 py-3 text-[14px] leading-relaxed text-ink-primary placeholder:text-ink-subtle transition-colors focus:border-hairline-hover focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-ink-subtle">
                {messageValue.trim().length > 0
                  ? s.msgCharCount(messageValue.trim().length)
                  : s.msgMetaHint}
              </span>
              <button
                type="submit"
                disabled={isAnalyzing}
                className="cta-crisp inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B0B0D]" />
                    <span>{s.analyzing}</span>
                  </>
                ) : (
                  <>
                    <span>{s.msgButton}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#0B0B0D]" strokeWidth={2.2} />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'qr' && (
          <div
            role="tabpanel"
            id="panel-qr"
            aria-labelledby="tab-qr"
            className="space-y-3"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="sr-only"
              aria-label={s.qrUploadAria}
            />

            {!qrFile ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-6 py-6 text-center transition-colors duration-200 ${
                  isDragging
                    ? 'border-champagne bg-obsidian'
                    : 'border-hairline bg-obsidian/80 hover:border-hairline-hover hover:bg-obsidian'
                }`}
              >
                <span className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-graphite">
                  <Upload
                    className={`h-4 w-4 ${
                      isDragging ? 'text-champagne' : 'text-ink-muted'
                    }`}
                    strokeWidth={1.75}
                  />
                </span>
                <span className="text-[13.5px] font-medium text-ink-primary">
                  {s.qrTitle}
                </span>
                <span className="mt-1 font-mono text-[11px] text-ink-subtle">
                  {s.qrHint} · {s.qrLocalNote}
                </span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-hairline bg-obsidian/90 p-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-graphite">
                    {qrPreviewUrl ? (
                      <img
                        src={qrPreviewUrl}
                        alt={s.qrPreviewAlt(qrFile.name)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-ink-muted" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[12.5px] text-ink-primary">
                      {qrFile.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-ink-subtle">
                      {isDecodingQr ? s.qrDecoding : formatFileSize(qrFile.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearFile}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-graphite px-3 text-[12px] text-ink-muted transition-colors hover:border-hairline-hover hover:text-ink-primary"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{s.qrClear}</span>
                </button>
              </div>
            )}

            {/* Direct UPI URI / decoded QR string input */}
            <div>
              <label
                htmlFor="scanner-primary-input"
                className="mb-1.5 block font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-subtle"
              >
                {s.qrPasteLabel}
              </label>
              <input
                ref={primaryInputRef}
                id="scanner-primary-input"
                type="text"
                value={upiPayload}
                onChange={(e) => {
                  setUpiPayload(e.target.value);
                  setActiveSampleId(null);
                  if (error || result) clearFeedback();
                }}
                placeholder={s.qrPastePlaceholder}
                spellCheck={false}
                autoComplete="off"
                className="w-full rounded-xl border border-hairline bg-obsidian/90 px-4 py-2.5 font-mono text-[12.5px] text-ink-primary placeholder:text-ink-subtle focus:border-hairline-hover focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isAnalyzing || isDecodingQr}
                className="cta-crisp inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isAnalyzing || isDecodingQr ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B0B0D]" />
                    <span>{isDecodingQr ? s.qrDecodingButton : s.analyzing}</span>
                  </>
                ) : (
                  <>
                    <span>{s.qrButton}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#0B0B0D]" strokeWidth={2.2} />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Inline Validation / Network Error */}
        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] text-rose-200"
          >
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400"
              strokeWidth={1.85}
            />
            <span>{error}</span>
          </div>
        )}

        {/* Real Dynamic Analysis Result */}
        {result && (
          <ResultCard
            key={result.id || result.analyzed_at}
            result={result}
            scanType={resultTab}
            scannedInput={resultInput}
            copy={copy}
            onReportSubmitted={onDataChanged}
          />
        )}

        {/* 4 Uniform Clickable Sample Pills */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-hairline/80 pt-4">
          <span className="mr-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-subtle">
            {s.samplesLabel}
          </span>
          {samples.map((sample) => {
            const isSelected = activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSampleClick(sample)}
                className={`inline-flex h-8 items-center justify-center whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-200 ${
                  isSelected
                    ? 'border-champagne/60 bg-graphite-elevated text-ink-primary'
                    : 'border-hairline bg-[#0F0F12] text-ink-muted hover:border-hairline-hover hover:bg-graphite-elevated hover:text-ink-primary'
                }`}
              >
                {sample.label}
              </button>
            );
          })}
        </div>
      </form>
    </div>
  );
}
