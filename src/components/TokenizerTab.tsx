'use client';

import { useState, useCallback } from 'react';
import { Cpu, AlertTriangle } from 'lucide-react';

interface CharAnalysis {
  char: string;
  codePoint: number;
  hex: string;
  category: string;
  suspicious: boolean;
  suspiciousReason?: string;
  utf8Bytes: string;
}

function getUnicodeCategory(cp: number): string {
  if (cp >= 0x0000 && cp <= 0x001F) return 'Control';
  if (cp >= 0x0020 && cp <= 0x007E) return 'Basic Latin';
  if (cp >= 0x0080 && cp <= 0x00FF) return 'Latin Extended';
  if (cp >= 0x0100 && cp <= 0x024F) return 'Latin Extended';
  if (cp >= 0x0250 && cp <= 0x02AF) return 'IPA Extensions';
  if (cp >= 0x0300 && cp <= 0x036F) return 'Combining Marks';
  if (cp >= 0x0370 && cp <= 0x03FF) return 'Greek';
  if (cp >= 0x0400 && cp <= 0x04FF) return 'Cyrillic';
  if (cp >= 0x0500 && cp <= 0x052F) return 'Cyrillic Supp.';
  if (cp >= 0x2000 && cp <= 0x206F) return 'General Punct.';
  if (cp >= 0x2070 && cp <= 0x209F) return 'Super/Subscripts';
  if (cp >= 0x20A0 && cp <= 0x20CF) return 'Currency';
  if (cp >= 0x2100 && cp <= 0x214F) return 'Letterlike';
  if (cp >= 0x2150 && cp <= 0x218F) return 'Number Forms';
  if (cp >= 0x2190 && cp <= 0x21FF) return 'Arrows';
  if (cp >= 0x2200 && cp <= 0x22FF) return 'Math Operators';
  if (cp >= 0x2460 && cp <= 0x24FF) return 'Enclosed Alphanum.';
  if (cp >= 0xFE00 && cp <= 0xFE0F) return 'Variation Sel.';
  if (cp >= 0xFF00 && cp <= 0xFFEF) return 'Fullwidth';
  if (cp >= 0x1D400 && cp <= 0x1D7FF) return 'Math Alphanum.';
  if (cp >= 0x1F100 && cp <= 0x1F1FF) return 'Enclosed Supp.';
  if (cp >= 0x10000) return 'Supplementary';
  return 'Other';
}

function isSuspicious(cp: number): { suspicious: boolean; reason?: string } {
  if (cp === 0x200B) return { suspicious: true, reason: 'Zero-width space' };
  if (cp === 0x200C) return { suspicious: true, reason: 'Zero-width non-joiner' };
  if (cp === 0x200D) return { suspicious: true, reason: 'Zero-width joiner' };
  if (cp === 0xFEFF) return { suspicious: true, reason: 'BOM / Zero-width no-break space' };
  if (cp === 0x2060) return { suspicious: true, reason: 'Word joiner' };
  if (cp === 0x2061) return { suspicious: true, reason: 'Function application' };
  if (cp === 0x2062) return { suspicious: true, reason: 'Invisible times' };
  if (cp === 0x2063) return { suspicious: true, reason: 'Invisible separator' };
  if (cp >= 0x202A && cp <= 0x202E) return { suspicious: true, reason: 'BiDi control' };
  if (cp >= 0x2066 && cp <= 0x2069) return { suspicious: true, reason: 'BiDi isolate' };
  if (cp >= 0x0300 && cp <= 0x036F) return { suspicious: true, reason: 'Combining mark' };
  if (cp >= 0x0400 && cp <= 0x04FF) return { suspicious: true, reason: 'Cyrillic character' };
  if (cp >= 0x1D400 && cp <= 0x1D7FF) return { suspicious: true, reason: 'Math symbol letter' };
  if (cp >= 0xFF01 && cp <= 0xFF5E) return { suspicious: true, reason: 'Fullwidth character' };
  if (cp >= 0x24B6 && cp <= 0x24FF) return { suspicious: true, reason: 'Enclosed character' };
  if (cp < 0x0020 && cp !== 0x000A && cp !== 0x000D && cp !== 0x0009) return { suspicious: true, reason: 'Control character' };
  return { suspicious: false };
}

function getUtf8Bytes(cp: number): string {
  if (cp <= 0x7F) return cp.toString(16).padStart(2, '0');
  const bytes: number[] = [];
  if (cp <= 0x7FF) {
    bytes.push(0xC0 | (cp >> 6), 0x80 | (cp & 0x3F));
  } else if (cp <= 0xFFFF) {
    bytes.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
  } else {
    bytes.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3F), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
  }
  return bytes.map(b => b.toString(16).padStart(2, '0')).join(' ');
}

function analyzeText(input: string): CharAnalysis[] {
  return Array.from(input).map(char => {
    const cp = char.codePointAt(0)!;
    const { suspicious, reason } = isSuspicious(cp);
    return {
      char,
      codePoint: cp,
      hex: 'U+' + cp.toString(16).toUpperCase().padStart(4, '0'),
      category: getUnicodeCategory(cp),
      suspicious,
      suspiciousReason: reason,
      utf8Bytes: getUtf8Bytes(cp),
    };
  });
}

export function TokenizerTab() {
  const [inputText, setInputText] = useState('');
  const [analysis, setAnalysis] = useState<CharAnalysis[] | null>(null);

  const handleAnalyze = useCallback(() => {
    if (!inputText) return;
    setAnalysis(analyzeText(inputText));
  }, [inputText]);

  const suspiciousCount = analysis?.filter(a => a.suspicious).length ?? 0;
  const uniqueCategories = analysis ? new Set(analysis.map(a => a.category)).size : 0;
  const byteLength = inputText ? new Blob([inputText]).size : 0;
  const charLength = inputText ? Array.from(inputText).length : 0;

  return (
    <div className="space-y-8">
      {/* Input */}
      <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste text to analyze character-by-character..."
          maxLength={10000}
          className="w-full h-28 px-5 py-4 rounded-lg bg-transparent
                     text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                     focus:outline-none resize-y"
        />
      </div>

      <button
        onClick={handleAnalyze}
        disabled={!inputText}
        className="flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm
                   bg-accent/20 text-accent border border-accent/40
                   hover:bg-accent/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <Cpu size={14} />
        Analyze
      </button>

      {/* Stats */}
      {analysis && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Characters', value: charLength },
            { label: 'Byte Length', value: byteLength },
            { label: 'Unicode Blocks', value: uniqueCategories },
            { label: 'Suspicious', value: suspiciousCount, warn: suspiciousCount > 0 },
          ].map(stat => (
            <div key={stat.label} className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
              <div className={`text-2xl font-bold font-mono ${stat.warn ? 'text-red-400' : 'text-zinc-200'}`}>
                {stat.value}
              </div>
              <div className="text-xs text-zinc-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Character grid */}
      {analysis && (
        <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-surface-light/50 text-zinc-500">
                  <th className="px-3 py-2.5 text-left">Char</th>
                  <th className="px-3 py-2.5 text-left">Code Point</th>
                  <th className="px-3 py-2.5 text-left">UTF-8</th>
                  <th className="px-3 py-2.5 text-left">Block</th>
                  <th className="px-3 py-2.5 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {analysis.map((a, i) => (
                  <tr
                    key={i}
                    className={`border-b border-surface-light/20 ${a.suspicious ? 'bg-red-500/5' : ''}`}
                  >
                    <td className="px-3 py-2 text-lg text-zinc-200">
                      {a.codePoint === 0x200B || a.codePoint === 0x200C || a.codePoint === 0x200D ||
                       a.codePoint === 0xFEFF || a.codePoint === 0x2060 || a.codePoint === 0x2063 ||
                       (a.codePoint >= 0x202A && a.codePoint <= 0x202E)
                        ? <span className="text-xs text-red-400 italic">[invisible]</span>
                        : a.char}
                    </td>
                    <td className="px-3 py-2 text-zinc-400">{a.hex}</td>
                    <td className="px-3 py-2 text-zinc-500">{a.utf8Bytes}</td>
                    <td className="px-3 py-2 text-zinc-500">{a.category}</td>
                    <td className="px-3 py-2">
                      {a.suspicious ? (
                        <span className="flex items-center gap-1 text-red-400">
                          <AlertTriangle size={11} />
                          {a.suspiciousReason}
                        </span>
                      ) : (
                        <span className="text-zinc-600">OK</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
