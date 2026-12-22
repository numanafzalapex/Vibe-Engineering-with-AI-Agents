'use client';

import type { ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

export interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
  retryPrompt?: string;
}

/**
 * Safely renders plain text, simple bullet lines (• or -), and **bold** spans
 * as React elements — zero dangerouslySetInnerHTML, zero XSS risk.
 */
function renderInlineBold(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function SafeMessageBody({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyBase: number) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={`list-${keyBase}`} className="chat-bubble-list">
        {listBuffer.map((item, idx) => (
          <li key={idx}>{renderInlineBold(item)}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    if (/^(•|-|\*)\s+/.test(line)) {
      listBuffer.push(line.replace(/^(•|-|\*)\s+/, ''));
    } else {
      flushList(idx);
      blocks.push(<p key={`p-${idx}`}>{renderInlineBold(line)}</p>);
    }
  });

  flushList(lines.length);
  return <>{blocks}</>;
}

interface ChatMessageProps {
  message: ChatMsg;
  onRetry?: (prompt: string) => void;
}

export function ChatMessage({ message, onRetry }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`chat-bubble ${
        isUser ? 'chat-bubble-user' : 'chat-bubble-assistant'
      } ${message.isError ? 'chat-bubble-error' : ''}`}
    >
      {isUser ? message.content : <SafeMessageBody content={message.content} />}

      {message.isError && message.retryPrompt && onRetry && (
        <div>
          <button
            type="button"
            className="chat-retry-btn"
            onClick={() => onRetry(message.retryPrompt!)}
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}
    </div>
  );
}
