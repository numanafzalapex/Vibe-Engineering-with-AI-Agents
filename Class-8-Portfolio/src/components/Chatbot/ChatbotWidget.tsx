'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Bot, MessageSquareText, Send, Trash2, X } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { ChatMessage, type ChatMsg } from './ChatMessage';

const INITIAL_MESSAGE: ChatMsg = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm Numan Afzal's AI portfolio assistant. Ask me anything about his experience, Oracle APEX systems, AI & RAG workflows, skills, certifications, or how to get in touch.",
};

interface ChatbotWidgetProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function ChatbotWidget({ isOpen, onOpen, onClose }: ChatbotWidgetProps) {
  const [messages, setMessages] = useState<ChatMsg[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'ai' | 'fallback' | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  // Manage focus entry/return and Esc close
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    if (!isOpen && wasOpenRef.current) {
      const target = previousFocusRef.current ?? fabRef.current;
      window.setTimeout(() => {
        if (target && target.isConnected) {
          target.focus();
        } else {
          fabRef.current?.focus();
        }
      }, 20);
    }

    wasOpenRef.current = isOpen;

    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, isOpen]);

  const sendMessage = async (rawText: string, retryErrorId?: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    let nextHistory: ChatMsg[];
    if (retryErrorId) {
      // Remove the error bubble without duplicating the user's previous prompt
      nextHistory = messages.filter((m) => m.id !== retryErrorId);
    } else {
      const userMsg: ChatMsg = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
      };
      nextHistory = [...messages, userMsg];
    }

    setMessages(nextHistory);
    if (!retryErrorId) {
      setInput('');
    }
    setLoading(true);

    try {
      const payload = nextHistory
        .filter((m) => !m.isError && m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payload }),
      });

      const contentType = res.headers.get('content-type') || '';
      let data: { reply?: string; mode?: 'ai' | 'fallback'; error?: string } = {};
      let streamedReply = '';

      if (contentType.includes('text/event-stream') && res.body) {
        setMode('ai');
        const assistantId = `a-${Date.now()}`;
        setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }]);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { value, done } = await reader.read();
          buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';
          for (const event of events) {
            const line = event.split('\n').find((item) => item.startsWith('data: '));
            if (!line) continue;
            const payload = line.slice(6);
            if (payload === '[DONE]') continue;
            const chunk = JSON.parse(payload) as { content?: string; error?: string };
            if (chunk.error) throw new Error(chunk.error);
            streamedReply += chunk.content || '';
            setMessages((prev) => prev.map((msg) =>
              msg.id === assistantId ? { ...msg, content: streamedReply } : msg
            ));
          }
          if (done) break;
        }
        if (!streamedReply) throw new Error('The assistant returned an empty response.');
        return;
      }

      data = (await res.json()) as { reply?: string; mode?: 'ai' | 'fallback'; error?: string };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach the assistant right now.');
      }

      if (data.mode) {
        setMode(data.mode);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply!,
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Network error. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: message,
          isError: true,
          retryPrompt: text,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
    inputRef.current?.focus();
  };

  const showStarters = messages.length === 1 && !loading;

  return (
    <>
      {!isOpen && (
        <button
          ref={fabRef}
          type="button"
          className="chat-fab"
          aria-label="Open AI assistant about Numan Afzal"
          aria-expanded={isOpen}
          aria-controls="portfolio-chatbot-panel"
          onClick={onOpen}
          title="Ask about Numan"
        >
          <MessageSquareText size={24} aria-hidden="true" />
        </button>
      )}

      {isOpen && (
        <section
          ref={panelRef}
          id="portfolio-chatbot-panel"
          className="chat-panel"
          role="dialog"
          aria-label="AI assistant about Numan Afzal"
        >
          <header className="chat-header">
            <div className="chat-header-info">
              <span className="chat-avatar" aria-hidden="true">
                <Bot size={20} />
              </span>
              <div>
                <h2 className="chat-title">Ask about Numan</h2>
                <span className="chat-status">
                  <span
                    className={`chat-status-dot ${mode === 'fallback' ? 'fallback' : ''}`}
                    aria-hidden="true"
                  />
                  {mode === 'ai'
                    ? 'AI assistant online'
                    : mode === 'fallback'
                    ? 'Local profile FAQ mode'
                    : 'Profile-grounded AI'}
                </span>
              </div>
            </div>

            <div className="chat-header-actions">
              <button
                type="button"
                className="neu-icon-btn neu-icon-btn-sm"
                aria-label="Clear conversation"
                title="Clear chat"
                onClick={handleClear}
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="neu-icon-btn neu-icon-btn-sm"
                aria-label="Close AI assistant"
                title="Close (Esc)"
                onClick={onClose}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="chat-messages" role="log" aria-live="polite" aria-label="Chat messages">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onRetry={(prompt) => void sendMessage(prompt, msg.id)}
              />
            ))}

            {showStarters && (
              <div className="chat-starters">
                <span className="chat-starters-label">Suggested questions</span>
                {PROFILE.starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="chat-starter-chip"
                    onClick={() => void sendMessage(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div
                className="chat-bubble chat-bubble-assistant chat-typing"
                aria-label="Assistant is typing"
              >
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <label htmlFor="chat-input" className="sr-only">
              Ask a question about Numan Afzal
            </label>
            <textarea
              ref={inputRef}
              id="chat-input"
              className="chat-textarea"
              rows={1}
              maxLength={1000}
              placeholder="Ask about skills, projects, or experience..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              disabled={loading}
            />
            <button
              type="submit"
              className="neu-btn neu-btn-primary chat-send-btn"
              aria-label="Send message"
              disabled={loading || !input.trim()}
            >
              <Send size={17} aria-hidden="true" />
            </button>
          </form>

          {mode === 'fallback' && (
            <div className="chat-mode-note">
              Running in grounded local FAQ mode (no LLM API key configured in .env).
            </div>
          )}
        </section>
      )}
    </>
  );
}
