"use client";

import { useEffect, useMemo, useState } from "react";
import { Bot, LoaderCircle, MessageSquare, Plus, Send, Sparkles, UserRound } from "lucide-react";
import { AppPage } from "@/components/app-page";
import { guestExpenses, guestPeople, guestTrips } from "@/lib/guest-storage";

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

export default function AssistantPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as ChatSession[];
      if (Array.isArray(saved) && saved.length) {
        setSessions(saved);
        setActiveId(saved[0].id);
      } else {
        const first = { id: id(), title: "New chat", updatedAt: new Date().toISOString(), messages: [welcomeMessage()] };
        setSessions([first]);
        setActiveId(first.id);
      }
    } catch {
      const first = { id: id(), title: "New chat", updatedAt: new Date().toISOString(), messages: [welcomeMessage()] };
      setSessions([first]);
      setActiveId(first.id);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [hydrated, sessions]);

  const active = useMemo(() => sessions.find((session) => session.id === activeId), [sessions, activeId]);
  const messages = active?.messages || [];

  function updateSession(sessionId: string, updater: (session: ChatSession) => ChatSession) {
    setSessions((current) => current.map((session) => session.id === sessionId ? updater(session) : session));
  }

  function createChat() {
    const next = { id: id(), title: "New chat", updatedAt: new Date().toISOString(), messages: [welcomeMessage()] };
    setSessions((current) => [next, ...current]);
    setActiveId(next.id);
    setError("");
  }

  function selectChat(sessionId: string) {
    if (sending) return;
    setActiveId(sessionId);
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
    if (!question || sending || !active) return;

    const sessionId = active.id;
    const assistantId = id();
    const userMessage: ChatMessage = { id: id(), role: "user", content: question };
    const pendingMessage: ChatMessage = { id: assistantId, role: "assistant", content: "", streaming: true };
    const previousMessages = active.messages.filter((message) => !message.streaming);
    const requestMessages = previousMessages.map(({ role, content }) => ({ role, content }));
    setDraft("");
    setError("");
    setSending(true);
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
      <div className="assistant-chat-layout">
        <aside className="assistant-history" aria-label="Conversation history">
          <button className="primary-button assistant-new-chat" onClick={createChat}><Plus size={16} /> New chat</button>
          <p className="assistant-history-label">Conversation history</p>
          <div className="assistant-history-list">
            {sessions.map((session) => <button key={session.id} className={`assistant-history-item ${session.id === activeId ? "active" : ""}`} onClick={() => selectChat(session.id)}><MessageSquare size={15} /><span>{session.title}</span></button>)}
          </div>
        </aside>

        <section className="assistant-chat-panel">
          <div className="assistant-chat-heading"><div className="assistant-large-icon"><Bot size={26} /></div><div><span className="hero-kicker"><Sparkles size={14} /> SettleTrip AI</span><h2>Make sense of your trip</h2><p>Answers use the currently selected trip and your permitted data.</p></div></div>
          <div className="assistant-data-note">Verified app data is used for trip-specific answers. General suggestions are labeled as guidance.</div>
          <div className="assistant-messages" aria-live="polite">
            {messages.map((message) => <div key={message.id} className={`assistant-message ${message.role}`}><div className="assistant-message-icon">{message.role === "assistant" ? <Bot size={15} /> : <UserRound size={15} />}</div><div className="assistant-message-body"><small>{message.role === "assistant" ? "SettleTrip Assistant" : "You"}</small><p>{message.content || (message.streaming ? "Thinking…" : "")}</p>{message.streaming && <LoaderCircle className="assistant-loading" size={14} />}</div></div>)}
          </div>
          {error && <div className="notice error assistant-error">{error}</div>}
          <form className="assistant-composer" onSubmit={send}><textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); if (draft.trim() && !sending) void send(); } }} placeholder="Ask about your expenses, settlements, or how to use SettleTrip…" rows={3} disabled={sending} /><button className="primary-button" disabled={sending || !draft.trim()} aria-label="Send message"><Send size={16} /> Send</button></form>
        </section>
      </div>
    </AppPage>
  );
}
