"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { Bot, Check, LoaderCircle, MessageSquare, MoreHorizontal, Pencil, Plus, Send, Sparkles, Trash2, UserRound, X } from "lucide-react";
import { AppPage } from "@/components/app-page";
import { guestExpenses, guestPeople, guestTrips } from "@/lib/guest-storage";
import styles from "./assistant.module.css";

type ChatMessage = { id: string; role: "user" | "assistant"; content: string; streaming?: boolean };
type ChatSession = { id: string; title: string; updatedAt: string; messages: ChatMessage[] };

const STORAGE_KEY = "settletrip-ai-chats";
const SESSION_KEY = "settletrip-ai-session-id";

function id() {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

function welcomeMessage(): ChatMessage {
  return { id: id(), role: "assistant", content: "Hi, I’m your SettleTrip Assistant. Ask about your selected trip’s expenses, participants, settlements, or how to use the app. I’ll distinguish verified app data from general guidance." };
}

function guestContext() {
  return {
    trips: guestTrips.all(),
    expenses: guestExpenses.all(),
    participants: guestPeople.all(),
  };
}

function inlineResponse(value: string) {
  return value.split(/(\*\*[^*]+\*\*)/g).map((part, index) => part.startsWith("**") && part.endsWith("**")
    ? <strong key={`${part}-${index}`}>{part.slice(2, -2)}</strong>
    : <span key={`${part}-${index}`}>{part}</span>);
}

function FormattedAssistantResponse({ content }: { content: string }) {
  return <div className="assistant-rich-text">{content.split(/\r?\n/).map((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) return <span className="assistant-response-space" key={`space-${index}`} />;
    const heading = line.match(/^#{1,3}\s+(.+)$/);
    if (heading) return <h3 key={`heading-${index}`}>{inlineResponse(heading[1])}</h3>;
    const bullet = line.match(/^[-*]\s+(.+)$/);
    if (bullet) return <div className="assistant-response-bullet" key={`bullet-${index}`}><span aria-hidden="true">•</span><span>{inlineResponse(bullet[1])}</span></div>;
    const numbered = line.match(/^(\d+)[.)]\s+(.+)$/);
    if (numbered) return <div className="assistant-response-bullet" key={`number-${index}`}><span aria-hidden="true">{numbered[1]}.</span><span>{inlineResponse(numbered[2])}</span></div>;
    return <p key={`line-${index}`}>{inlineResponse(line)}</p>;
  })}</div>;
}

export default function AssistantPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [renamingId, setRenamingId] = useState("");
  const [renameDraft, setRenameDraft] = useState("");
  const [menuOpenId, setMenuOpenId] = useState("");
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as ChatSession[];
      if (Array.isArray(saved) && saved.length) {
        setSessions(saved);
        setActiveId(saved[0].id);
      }
    } catch { setSessions([]); setActiveId(""); }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [hydrated, sessions]);

  useEffect(() => {
    if (!menuOpenId) return;
    const closeMenu = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest(".assistant-history-actions")) return;
      setMenuOpenId("");
      setMenuPosition(null);
    };
    document.addEventListener("pointerdown", closeMenu);
    return () => document.removeEventListener("pointerdown", closeMenu);
  }, [menuOpenId]);

  const active = useMemo(() => sessions.find((session) => session.id === activeId), [sessions, activeId]);
  const messages = active?.messages || [];

  function updateSession(sessionId: string, updater: (session: ChatSession) => ChatSession) {
    setSessions((current) => current.map((session) => session.id === sessionId ? updater(session) : session));
  }

  function createChat() {
    setActiveId("");
    setDraft("");
    setError("");
    setRenamingId("");
    setMenuOpenId("");
    setMenuPosition(null);
  }

  function selectChat(sessionId: string) {
    if (sending) return;
    setActiveId(sessionId);
    setError("");
    setRenamingId("");
    setMenuOpenId("");
    setMenuPosition(null);
  }

  function startRename(event: MouseEvent<HTMLButtonElement>, session: ChatSession) {
    event.stopPropagation();
    if (sending) return;
    setRenamingId(session.id);
    setRenameDraft(session.title === "New chat" ? "" : session.title);
    setError("");
    setMenuOpenId("");
    setMenuPosition(null);
  }

  function toggleMenu(event: MouseEvent<HTMLButtonElement>, sessionId: string) {
    event.stopPropagation();
    if (sending) return;
    if (menuOpenId === sessionId) {
      setMenuOpenId("");
      setMenuPosition(null);
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    setMenuPosition({
      top: Math.min(bounds.bottom + 6, window.innerHeight - 90),
      left: Math.max(8, Math.min(bounds.right - 148, window.innerWidth - 156)),
    });
    setMenuOpenId(sessionId);
  }

  function cancelRename(event?: { stopPropagation: () => void }) {
    event?.stopPropagation();
    setRenamingId("");
    setRenameDraft("");
  }

  function saveRename(event: { preventDefault: () => void; stopPropagation: () => void }, sessionId: string) {
    event.preventDefault();
    event.stopPropagation();
    const title = renameDraft.trim();
    if (!title) return;
    updateSession(sessionId, (session) => ({ ...session, title }));
    cancelRename();
  }

  function deleteChat(event: MouseEvent<HTMLButtonElement>, sessionId: string) {
    event.stopPropagation();
    if (sending) return;
    const session = sessions.find((item) => item.id === sessionId);
    if (!session || !window.confirm(`Delete “${session.title}”? This cannot be undone.`)) return;
    const remaining = sessions.filter((item) => item.id !== sessionId);
    setSessions(remaining);
    if (activeId === sessionId) setActiveId(remaining[0]?.id || "");
    if (renamingId === sessionId) cancelRename();
    setMenuOpenId("");
    setMenuPosition(null);
    setError("");
  }

  function appendToAssistant(sessionId: string, assistantId: string, value: string, streaming?: boolean) {
    updateSession(sessionId, (session) => ({
      ...session,
      updatedAt: new Date().toISOString(),
      messages: session.messages.map((message) => message.id === assistantId ? { ...message, content: `${message.content}${value}`, streaming } : message),
    }));
  }

  async function send(event?: { preventDefault: () => void }) {
    event?.preventDefault();
    const question = draft.trim();
    if (!question || sending) return;

    const session = active || { id: id(), title: "New chat", updatedAt: new Date().toISOString(), messages: [welcomeMessage()] };
    const sessionId = session.id;
    const assistantId = id();
    const userMessage: ChatMessage = { id: id(), role: "user", content: question };
    const pendingMessage: ChatMessage = { id: assistantId, role: "assistant", content: "", streaming: true };
    const previousMessages = session.messages.filter((message) => !message.streaming);
    const requestMessages = previousMessages.map(({ role, content }) => ({ role, content }));
    setDraft("");
    setError("");
    setSending(true);
    if (!active) {
      setSessions((current) => [session, ...current]);
      setActiveId(sessionId);
    }
    updateSession(sessionId, (session) => ({
      ...session,
      title: session.title === "New chat" ? question.slice(0, 42) : session.title,
      updatedAt: new Date().toISOString(),
      messages: [...session.messages.filter((message) => !message.streaming), userMessage, pendingMessage],
    }));

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...requestMessages, { role: "user", content: question }],
          tripId: localStorage.getItem("settletrip-selected-trip") || "",
          pageContext: new URLSearchParams(window.location.search).get("from") || "/assistant",
          guestSessionId: localStorage.getItem(SESSION_KEY) || (() => { const value = id(); localStorage.setItem(SESSION_KEY, value); return value; })(),
          guestContext: guestContext(),
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "The assistant could not respond.");
      }
      if (!response.body) throw new Error("The assistant returned an empty response.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamError = "";
      const processLine = (line: string) => {
        if (!line.startsWith("data: ")) return;
        try {
          const payload = JSON.parse(line.slice(6)) as { type?: string; text?: string; message?: string };
          if (payload.type === "delta" && payload.text) appendToAssistant(sessionId, assistantId, payload.text, true);
          if (payload.type === "error") streamError = payload.message || "The assistant could not complete the response.";
        } catch {
          streamError = "The assistant returned an unreadable response.";
        }
      };

      while (true) {
        const chunk = await reader.read();
        buffer += decoder.decode(chunk.value || new Uint8Array(), { stream: !chunk.done });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        lines.forEach(processLine);
        if (chunk.done) break;
      }
      if (buffer) processLine(buffer);
      if (streamError) throw new Error(streamError);
      updateSession(sessionId, (session) => ({ ...session, messages: session.messages.map((message) => message.id === assistantId ? { ...message, streaming: false } : message) }));
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "The assistant could not respond.";
      setError(message);
      updateSession(sessionId, (session) => ({ ...session, messages: session.messages.map((item) => item.id === assistantId ? { ...item, content: message, streaming: false } : item) }));
    } finally {
      setSending(false);
    }
  }

  return (
    <AppPage title="Trip assistant" description="Ask questions about your authorized trip data or get guidance on using SettleTrip.">
      <div className={`assistant-chat-layout ${styles.mobileNativeAssistant}`}>
        <aside className="assistant-history" aria-label="Conversation history">
          <button className="primary-button assistant-new-chat" onClick={createChat}><Plus size={16} /> New chat</button>
          <p className="assistant-history-label">Conversation history</p>
          <div className="assistant-history-list">
            {sessions.map((session) => renamingId === session.id ? (
              <form key={session.id} className="assistant-history-rename" onSubmit={(event) => saveRename(event, session.id)}>
                <input value={renameDraft} onChange={(event) => setRenameDraft(event.target.value)} autoFocus aria-label="Chat name" maxLength={60} />
                <button type="submit" className="assistant-history-action" disabled={!renameDraft.trim()} aria-label="Save chat name"><Check size={14} /></button>
                <button type="button" className="assistant-history-action" onClick={cancelRename} aria-label="Cancel rename"><X size={14} /></button>
              </form>
            ) : (
              <div key={session.id} className={`assistant-history-item-row ${session.id === activeId ? "active" : ""}`}>
                <button type="button" className="assistant-history-item" onClick={() => selectChat(session.id)} aria-current={session.id === activeId ? "page" : undefined}><MessageSquare size={15} /><span>{session.title}</span></button>
                <div className="assistant-history-actions">
                  <button type="button" className="assistant-history-menu-trigger" onClick={(event) => toggleMenu(event, session.id)} disabled={sending} aria-label={`More options for ${session.title}`} aria-expanded={menuOpenId === session.id} aria-haspopup="menu"><MoreHorizontal size={17} /></button>
                  {menuOpenId === session.id && menuPosition && <div className="assistant-history-menu" role="menu" style={menuPosition}>
                    <button type="button" className="assistant-history-menu-item" onClick={(event) => startRename(event, session)} role="menuitem"><Pencil size={14} /> Rename</button>
                    <button type="button" className="assistant-history-menu-item danger" onClick={(event) => deleteChat(event, session.id)} role="menuitem"><Trash2 size={14} /> Delete</button>
                  </div>}
                </div>
              </div>
            ))}
            {!sessions.length && <p className="assistant-history-empty">No saved chats yet. Send a message to start one.</p>}
          </div>
        </aside>

        <section className="assistant-chat-panel">
          <div className="assistant-chat-heading"><div className="assistant-large-icon"><Bot size={26} /></div><div><span className="hero-kicker"><Sparkles size={14} /> SettleTrip AI</span><h2>Make sense of your trip</h2><p>Answers use the currently selected trip and your permitted data.</p></div></div>
          <div className="assistant-data-note">Verified app data is used for trip-specific answers. General suggestions are labeled as guidance.</div>
          <div className="assistant-messages" aria-live="polite">
            {messages.map((message) => <div key={message.id} className={`assistant-message ${message.role}`}><div className="assistant-message-icon">{message.role === "assistant" ? <Bot size={15} /> : <UserRound size={15} />}</div><div className="assistant-message-body"><small>{message.role === "assistant" ? "SettleTrip Assistant" : "You"}</small>{message.role === "assistant" && message.content ? <FormattedAssistantResponse content={message.content} /> : <p>{message.content || (message.streaming ? "Thinking…" : "")}</p>}{message.streaming && <LoaderCircle className="assistant-loading" size={14} />}</div></div>)}
          </div>
          {error && <div className="notice error assistant-error">{error}</div>}
          <form className="assistant-composer" onSubmit={send}><textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); if (draft.trim() && !sending) void send(); } }} placeholder="Ask about your expenses, settlements, or how to use SettleTrip…" rows={3} disabled={sending} /><button className="primary-button" disabled={sending || !draft.trim()} aria-label="Send message"><Send size={16} /> Send</button></form>
        </section>
      </div>
    </AppPage>
  );
}
