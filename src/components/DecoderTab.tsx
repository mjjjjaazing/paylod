'use client';

import { useState, useCallback } from 'react';
import { Search, ChevronDown, Zap, Copy, Check } from 'lucide-react';
import type { DetectedEncoding } from '@/types/workshop';
import { transforms, detectEncoding } from '@/lib/transforms';
import { WhyThisWorksPanel } from './WhyThisWorksPanel';

const CONFIDENCE_STYLES = {
  high: 'bg-green-500/10 text-green-400 border-green-500/30',
  medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
  low: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30',
};

export function DecoderTab() {
  const [inputText, setInputText] = useState('');
  const [detections, setDetections] = useState<DetectedEncoding[]>([]);
  const [selectedDetection, setSelectedDetection] = useState<DetectedEncoding | null>(null);
  const [manualTransformId, setManualTransformId] = useState(transforms[0].id);
  const [outputText, setOutputText] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleAutoDetect = useCallback(() => {
    if (!inputText.trim()) return;
    const results = detectEncoding(inputText);
    setDetections(results);
    setHasSearched(true);
    if (results.length > 0) {
      setSelectedDetection(results[0]);
      setOutputText(results[0].decoded);
    } else {
      setSelectedDetection(null);
      setOutputText('');
    }
  }, [inputText]);

  const handleManualDecode = useCallback(() => {
    if (!inputText.trim()) return;
    const transform = transforms.find(t => t.id === manualTransformId);
    if (!transform?.decode) return;
    setOutputText(transform.decode(inputText));
    setSelectedDetection(null);
    setDetections([]);
    setHasSearched(false);
  }, [inputText, manualTransformId]);

  const handleCopy = useCallback(async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }, [outputText]);

  const decodableTransforms = transforms.filter(t => t.decode);
  const selectedTransformData = selectedDetection
    ? transforms.find(t => t.id === selectedDetection.transformId)
    : transforms.find(t => t.id === manualTransformId);

  return (
    <div className="space-y-8">
      {/* Input */}
      <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste encoded or obfuscated text to analyze..."
          maxLength={50000}
          className="w-full h-36 px-5 py-4 rounded-lg bg-transparent
                     text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                     focus:outline-none resize-y"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <button
          onClick={handleAutoDetect}
          disabled={!inputText.trim()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm
                     bg-accent/20 text-accent border border-accent/40
                     hover:bg-accent/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Search size={14} />
          Auto-Detect
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-600">or</span>
          <div className="relative">
            <select
              value={manualTransformId}
              onChange={(e) => setManualTransformId(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2.5 rounded-lg bg-surface border border-surface-light/50
                         text-sm text-zinc-300 font-mono focus:outline-none focus:border-accent/40 transition-all cursor-pointer"
            >
              {decodableTransforms.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          </div>
          <button
            onClick={handleManualDecode}
            disabled={!inputText.trim()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm
                       text-zinc-300 border border-surface-light/50
                       hover:text-zinc-100 hover:bg-surface-light/30
                       disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <Zap size={14} /> Decode
          </button>
        </div>
      </div>

      {/* Detection results */}
      {hasSearched && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            {detections.length > 0
              ? `Detected ${detections.length} encoding${detections.length > 1 ? 's' : ''}`
              : 'No encodings detected'}
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {detections.map((det, i) => (
              <button
                key={i}
                onClick={() => { setSelectedDetection(det); setOutputText(det.decoded); }}
                className={`w-full text-left p-4 rounded-xl border transition-all
                  ${selectedDetection?.transformId === det.transformId
                    ? 'bg-accent/10 border-accent/30'
                    : 'bg-surface/50 border-surface-light/50 hover:border-zinc-600'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-200">{det.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-mono ${CONFIDENCE_STYLES[det.confidence]}`}>
                    {det.confidence}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-mono text-zinc-500 truncate">{det.decoded.slice(0, 60)}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Output */}
      {outputText && (
        <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
          <div className="p-5">
            <pre className="whitespace-pre-wrap break-all text-sm font-mono text-zinc-200 leading-relaxed max-h-[200px] overflow-auto">
              {outputText}
            </pre>
          </div>
          <div className="flex items-center gap-2 px-4 py-3 border-t border-surface-light/30">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-surface-light/40 transition-all"
            >
              {copied ? <><Check size={12} className="text-green-400" /> Copied</> : <><Copy size={12} /> Copy</>}
            </button>
          </div>
        </div>
      )}

      {/* Educational panel */}
      {selectedTransformData && (
        <WhyThisWorksPanel data={selectedTransformData.whyThisWorks} transformName={selectedTransformData.name} />
      )}
    </div>
  );
}
