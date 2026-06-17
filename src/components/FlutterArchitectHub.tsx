import React, { useState } from 'react';
import { flutterCodeSnippets } from '../flutterCode';
import { Copy, Check, FileCode, CheckCircle, Database, Layers, ArrowLeftRight, Award } from 'lucide-react';

export default function FlutterArchitectHub() {
  const [selectedSnippetIndex, setSelectedSnippetIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeSnippet = flutterCodeSnippets[selectedSnippetIndex];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#16161D] rounded-xl border border-gray-800 overflow-hidden" id="flutter-architect-hub">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-950/40 via-[#161622] to-[#111119] border-b border-gray-850 text-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-indigo-500/10 text-indigo-300 text-[10px] px-2.5 py-1 rounded-full font-mono uppercase tracking-wider font-semibold border border-indigo-500/20">
                Flutter / Dart Architecture
              </span>
              <span className="bg-gray-800 text-gray-400 text-[10px] px-2.5 py-1 rounded-full font-sans font-medium border border-gray-700">
                v1.0.0
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight text-white">Flutter Architect Hub</h1>
            <p className="text-gray-400 mt-1 max-w-2xl text-sm sm:text-base">
              Explore your robust relational SQLite/Drift databases, optimized transactional mechanics, and clean BLoC/Provider states. Completely production-ready, commented, and responsive.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-[#1F1F27]/60 p-3 rounded-lg border border-gray-800 self-stretch sm:self-auto justify-center">
            <Award className="w-10 h-10 text-yellow-400 shrink-0" />
            <div className="text-left font-sans">
              <p className="text-xs text-gray-500 font-medium">Architect Level</p>
              <p className="text-sm font-bold text-white">Flutter Senior Expert</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Left Side File Tree & Description */}
        <div className="lg:col-span-4 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-gray-800 bg-[#16161D]">
          <h2 className="text-xs font-mono font-semibold tracking-wider text-gray-500 uppercase mb-4 text-left">
            Architecture Blueprint Files
          </h2>
          <div className="space-y-1.5">
            {flutterCodeSnippets.map((snippet, index) => {
              const isActive = index === selectedSnippetIndex;
              return (
                <button
                  key={snippet.filename}
                  id={`btn-snippet-${index}`}
                  onClick={() => setSelectedSnippetIndex(index)}
                  className={`w-full text-left p-3 rounded-lg transition-all flex items-start gap-3 border cursor-pointer ${
                    isActive
                      ? 'bg-indigo-500/10 border-indigo-500/35 text-indigo-300 shadow-md'
                      : 'border-transparent text-gray-400 hover:bg-[#1F1F27]/65 hover:text-white'
                  }`}
                >
                  <FileCode className={`w-5 h-5 mt-0.5 shrink-0 ${isActive ? 'text-indigo-450' : 'text-gray-500'}`} />
                  <div className="min-w-0 animate-fade-in">
                    <p className="text-sm font-semibold font-mono tracking-wide truncate">{snippet.filename}</p>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">{snippet.description}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 border-t border-gray-800 pt-6 text-left">
            <h3 className="text-xs font-mono font-semibold tracking-wider text-gray-500 uppercase mb-3 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-indigo-400" /> Key Design Specs
            </h3>
            <ul className="space-y-3.5 text-xs text-gray-400">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-550 shrink-0 mt-0.5" />
                <span>
                  <strong>Strict ACID Integrity:</strong> DB transactions handle the checkout formula <code className="bg-gray-800/60 border border-gray-750 px-1 py-0.5 rounded font-mono text-xs">Stock = Opening + Purch - Sales</code> on the SQLite disk directly.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-550 shrink-0 mt-0.5" />
                <span>
                  <strong>Safe Offline Controls:</strong> Prevents items checkout from pushing state levels below zero, throwing custom runtime rollback exceptions.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-550 shrink-0 mt-0.5" />
                <span>
                  <strong>Modern State Decoupling:</strong> Completely compatible with <code className="bg-gray-800/65 border border-gray-750 px-1.5 py-0.5 rounded font-mono text-xs text-indigo-300">flutter_bloc</code> or simple <code className="bg-gray-800/65 border border-gray-750 px-1.5 py-0.5 rounded font-mono text-xs text-[#06D6A0]">Provider</code> with reactive trigger notification signals.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Side Code Panel */}
        <div className="lg:col-span-8 p-4 sm:p-6 bg-[#111115] text-gray-100 flex flex-col justify-between max-h-[700px] overflow-hidden lg:h-[700px]">
          <div className="flex items-center justify-between border-b border-gray-850 pb-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
              <span className="text-xs font-mono text-gray-500 pl-2">{activeSnippet.filename}</span>
            </div>
            <button
              id="copy-code-btn"
              onClick={handleCopy}
              className="px-3 py-1.5 bg-[#1F1F27] hover:bg-gray-800 text-gray-300 hover:text-white rounded-md text-xs font-mono flex items-center gap-2 transition-all cursor-pointer border border-gray-750 active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-4 grow overflow-y-auto font-mono text-xs p-3 bg-black/60 border border-gray-900 rounded-lg selection:bg-indigo-600/50 selection:text-white text-left">
            <pre className="whitespace-pre">{activeSnippet.code}</pre>
          </div>

          <div className="pt-4 border-t border-gray-800 mt-4 shrink-0 flex items-center justify-between text-xs text-gray-550 font-mono">
            <span>Language: {activeSnippet.language.toUpperCase()}</span>
            <span>Lines: {activeSnippet.code.split('\n').length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
