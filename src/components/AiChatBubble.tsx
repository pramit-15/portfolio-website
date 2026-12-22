"use client";

import React, { useState, useRef, useEffect } from "react";
import { personalInfo } from "../data/portfolioData";
import { X, Send, Terminal, RefreshCw, Copy, Check } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  source?: "gemini" | "portfolio";
}

const promptChips = [
  "What did Pramit build with LangGraph?",
  "What was the AI-UILS search benchmark?",
  "How was MDRP validated?",
  "Which certifications does Pramit hold?",
];

interface AiChatBubbleProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const AiChatBubble: React.FC<AiChatBubbleProps> = ({ isOpen, onClose, onOpen }) => {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Ask me about Pramit’s education, projects, skills or certifications. I’ll show relevant excerpts from his résumé.",
      source: "portfolio",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Global ⌘K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else onOpen();
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input.trim();
    if (!textToSend || loading) return;

    const userMessage: Message = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend }),
      });

      const data = await res.json();

      if (typeof data.reply !== "string") throw new Error();
      setMessages(prev => [...prev, { role: "assistant", content: data.reply, source: data.source }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Unable to connect. Please try again or open the résumé." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Docked Floating Trigger */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={onOpen}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-surface hairline-border hover:border-accent text-white shadow-xl transition-all font-mono text-xs"
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <Terminal className="w-4 h-4 text-accent" />
            <span className="font-semibold text-white">Ask AI Assistant</span>
            <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-canvas text-[10px] text-muted border border-white/[0.1]">
              ⌘K
            </kbd>
          </button>
        </div>
      )}

      {/* Expanded Terminal Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[440px] max-h-[min(580px,90dvh)] flex flex-col rounded-2xl bg-terminal-base hairline-border shadow-2xl font-mono text-xs overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#171717] border-b hairline-divider">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-accent" />
              <div>
                <div className="text-white font-bold text-xs">Pramit AI Assistant</div>
                <div className="text-[10px] text-accent flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <a href="/Pramit-Shrivastav-Resume.pdf" download className="underline">Download résumé</a>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1 rounded-lg text-muted hover:text-white hover:bg-surface transition-colors"
              aria-label="Close AI assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Prompt Chips */}
          <div className="p-2.5 bg-[#141414] border-b hairline-divider flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {promptChips.map((chip, i) => (
              <button
                key={i}
                onClick={() => handleSend(chip)}
                className="px-2.5 py-1 rounded-md bg-surface/60 hairline-border hover:border-accent text-primary text-[10px] whitespace-nowrap hover:text-white transition-all shrink-0"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 max-h-[340px]">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] p-3 rounded-xl leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-accent text-canvas font-semibold font-sans"
                      : "bg-surface/50 hairline-border text-primary font-sans text-xs"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === "assistant" && (
                  <div className="flex items-center gap-2 flex-wrap text-[11px] text-muted mt-1 px-1">
                    <span>
                      {msg.source === "gemini" ? "Résumé · Gemini 3.1 Flash-Lite" : "Portfolio"}
                    </span>
                    <span>•</span>
                    <button
                      onClick={() => handleCopy(msg.content, idx)}
                      className="hover:text-white flex items-center gap-1"
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check className="w-2.5 h-2.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    {idx > 0 && (
                      <a className="text-accent underline" title="Send feedback by email"
                        href={`mailto:${personalInfo.email}?subject=Portfolio%20assistant%20feedback&body=${encodeURIComponent("My feedback:\n\nAssistant response:\n" + msg.content)}`}>
                        Email feedback
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-accent text-xs p-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Checking the résumé…</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <p className="px-4 py-1 text-[11px] text-muted">Questions go to Google Gemini. Please omit sensitive information.</p>
          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-[#171717] border-t hairline-divider flex items-center gap-2"
          >
            <input
              type="text" maxLength={600}
              aria-label="Ask the AI engineering assistant"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about failovers, SHAP, tests (or press Enter)..."
              className="flex-1 px-3 py-2 rounded-lg bg-canvas hairline-border focus:border-accent focus:outline-none text-white text-xs font-sans placeholder:text-muted/60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 rounded-lg bg-accent text-canvas font-bold disabled:opacity-40 hover:bg-accent/90 transition-all"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
