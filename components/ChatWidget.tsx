"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CalendarCheck, Calculator, CreditCard, MessageCircle, Phone, RotateCcw, Send, Square, ThumbsDown, ThumbsUp, TriangleAlert, X } from "lucide-react";
import { company, getMaterial } from "@/lib/company";
import { ACTIONS, ASSISTANT_NAME, type ChatAction, type ChatContext } from "@/lib/assistant";
import { scrollToId, useApp } from "./AppProvider";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: number;
  error?: boolean;
  stopped?: boolean;
  feedback?: "up" | "down";
}

const STORAGE_KEY = "np-chat-v1";
const GREETED_KEY = "np-chat-greeted";
const MAX_INPUT = 2000;
const MAX_STORED = 40;

const WELCOME: Message = {
  id: "welcome",
  role: "assistant",
  content: `Hi, I'm ${ASSISTANT_NAME}, ${company.name}'s AI assistant. I can help with leaks, hail damage and insurance claims, materials, pricing, or booking a free inspection. What's going on with your roof?`,
  time: 0,
};

const SUGGESTIONS = [
  "My roof is leaking right now",
  "Do you help with hail insurance claims?",
  "How much does a new roof cost?",
  "Is metal worth it over asphalt?",
];

const ACTION_RE = /\[\[(book|estimate|call|emergency|financing)\]\]/g;

const uid = () => Math.random().toString(36).slice(2, 10);

/** Split assistant text into display text and action buttons, hiding a half-streamed tag. */
function parseActions(content: string) {
  const actions = new Set<ChatAction>();
  for (const m of content.matchAll(ACTION_RE)) actions.add(m[1] as ChatAction);
  const text = content.replace(ACTION_RE, "").replace(/\[\[?[a-z]*\]?$/, "").trim();
  return { text, actions: [...actions] };
}

/** Minimal, safe markdown: paragraphs, "- " and "1. " lists, **bold**. No HTML is ever injected. */
function renderRich(text: string): ReactNode {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    blocks.push(
      <Tag key={blocks.length}>
        {list.items.map((it, i) => (
          <li key={i}>{inline(it)}</li>
        ))}
      </Tag>
    );
    list = null;
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)/);
    const numbered = line.match(/^\d+[.)]\s+(.*)/);
    if (bullet || numbered) {
      const ordered = !!numbered;
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push((bullet ?? numbered)![1]);
    } else if (line) {
      flush();
      blocks.push(<p key={blocks.length}>{inline(line)}</p>);
    } else {
      flush();
    }
  }
  flush();
  return blocks;
}

function inline(text: string): ReactNode {
  const phoneRe = /(\(\d{3}\) \d{3}-\d{4})/;
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return (
      <Fragment key={i}>
        {part.split(phoneRe).map((seg, j) =>
          phoneRe.test(seg) ? (
            <a key={j} href={`tel:+1${seg.replace(/\D/g, "")}`}>
              {seg}
            </a>
          ) : (
            seg
          )
        )}
      </Fragment>
    );
  });
}

const timeLabel = (t: number) => (t ? new Date(t).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "");

export function ChatWidget() {
  const { chatOpen, openChat, closeChat, chatDraft, consumeChatDraft, openBooking, estimate, zipCheck, toast } = useApp();
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const loaded = useRef(false);

  // Restore the conversation from this browser
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (Array.isArray(saved) && saved.length) setMessages(saved);
    } catch {}
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current || streaming) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED)));
    } catch {}
  }, [messages, streaming]);

  // One gentle prompt per session, a few seconds in
  useEffect(() => {
    let greeted = false;
    try {
      greeted = sessionStorage.getItem(GREETED_KEY) === "1";
    } catch {}
    if (greeted) return;
    const t = setTimeout(() => setTeaser(true), 8000);
    return () => clearTimeout(t);
  }, []);

  const dismissTeaser = () => {
    setTeaser(false);
    try {
      sessionStorage.setItem(GREETED_KEY, "1");
    } catch {}
  };

  // Keep the newest message in view
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, chatOpen, streaming]);

  useEffect(() => {
    if (chatOpen) {
      dismissTeaser();
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [chatOpen]);

  const buildContext = useCallback((): ChatContext => {
    const ctx: ChatContext = {};
    if (estimate) {
      ctx.estimate = {
        low: estimate.low,
        high: estimate.high,
        squares: estimate.squares,
        material: getMaterial(estimate.input.material).name,
      };
    }
    if (zipCheck) ctx.zip = zipCheck;
    return ctx;
  }, [estimate, zipCheck]);

  const send = useCallback(
    async (text: string, base?: Message[]) => {
      const content = text.trim().slice(0, MAX_INPUT);
      if (!content || streaming) return;

      const userMsg: Message = { id: uid(), role: "user", content, time: Date.now() };
      const history = [...(base ?? messages).filter((m) => !m.error), userMsg];
      const replyId = uid();
      setMessages([...history, { id: replyId, role: "assistant", content: "", time: Date.now() }]);
      setInput("");
      setStreaming(true);

      const patch = (fields: Partial<Message>) =>
        setMessages((ms) => ms.map((m) => (m.id === replyId ? { ...m, ...fields } : m)));

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      let acc = "";

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.map(({ role, content }) => ({ role, content })),
            context: buildContext(),
          }),
          signal: ctrl.signal,
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? `${ASSISTANT_NAME} is unavailable right now.`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          patch({ content: acc });
        }
        if (!acc.trim()) throw new Error(`${ASSISTANT_NAME} didn't return an answer. Try rephrasing your question.`);
      } catch (err) {
        if (ctrl.signal.aborted) {
          patch({ content: acc, stopped: true });
        } else {
          patch({
            content: `${(err as Error).message} You can also call us at ${company.phone}.`,
            error: true,
          });
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
      }
    },
    [messages, streaming, buildContext]
  );

  // Questions handed over from elsewhere on the page ("Ask Ridge about …")
  useEffect(() => {
    if (chatOpen && chatDraft && !streaming) {
      const draft = consumeChatDraft();
      if (draft) send(draft);
    }
  }, [chatOpen, chatDraft, streaming, consumeChatDraft, send]);

  const stop = () => abortRef.current?.abort();

  const retry = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    const idx = messages.lastIndexOf(lastUser);
    send(lastUser.content, messages.slice(0, idx));
  };

  const reset = () => {
    stop();
    setMessages([WELCOME]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    inputRef.current?.focus();
  };

  const close = () => {
    closeChat();
    launcherRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  };

  const runAction = (a: ChatAction) => {
    const mobile = window.matchMedia("(max-width: 640px)").matches;
    if (a === "book") openBooking();
    if (a === "estimate" || a === "financing") {
      if (mobile) closeChat();
      scrollToId(a === "estimate" ? "estimate" : "financing");
    }
  };

  const rate = (id: string, feedback: "up" | "down") => {
    setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, feedback } : m)));
    toast(feedback === "up" ? "Thanks, glad that helped." : "Thanks. We'll use this to improve Ridge.", "info");
  };

  const lastMessage = messages[messages.length - 1];
  const showSuggestions = messages.length === 1 && !streaming;

  return (
    <div className="chat" data-open={chatOpen}>
      {!chatOpen && teaser && (
        <div className="chat__teaser" role="status">
          <button className="chat__teaser-body" onClick={() => openChat()}>
            Questions about a leak, hail damage or pricing? I can help right now.
          </button>
          <button className="icon-btn" onClick={dismissTeaser} aria-label="Dismiss chat prompt">
            <X size={14} />
          </button>
        </div>
      )}

      {!chatOpen && (
        <button ref={launcherRef} className="chat__launcher" onClick={() => openChat()} aria-label={`Chat with ${ASSISTANT_NAME}, our AI assistant`}>
          <MessageCircle size={22} aria-hidden="true" />
          <span>Ask {ASSISTANT_NAME}</span>
          {teaser && <span className="chat__dot" aria-hidden="true" />}
        </button>
      )}

      {chatOpen && (
        <section
          className="chat__panel"
          role="dialog"
          aria-label={`Chat with ${ASSISTANT_NAME}`}
          onKeyDown={(e) => e.key === "Escape" && close()}
        >
          <header className="chat__head">
            <div className="chat__avatar" aria-hidden="true">
              <svg viewBox="0 0 32 22">
                <path d="M2 19 L16 5 L30 19" fill="none" stroke="currentColor" strokeWidth="4" />
              </svg>
            </div>
            <div className="chat__who">
              <strong>{ASSISTANT_NAME}</strong>
              <span>
                <span className="chat__status" aria-hidden="true" /> AI assistant, answers in seconds
              </span>
            </div>
            <button className="icon-btn" onClick={reset} aria-label="Start a new conversation" title="New conversation">
              <RotateCcw size={18} />
            </button>
            <button className="icon-btn" onClick={close} aria-label="Close chat">
              <X size={20} />
            </button>
          </header>

          <div className="chat__log" ref={logRef} role="log" aria-live="polite" aria-busy={streaming}>
            {messages.map((m) => {
              const isTyping = streaming && m.id === lastMessage.id && m.role === "assistant" && !m.content;
              if (m.role === "user") {
                return (
                  <div key={m.id} className="msg msg--user">
                    <div className="msg__bubble">{m.content}</div>
                    <time className="msg__time">{timeLabel(m.time)}</time>
                  </div>
                );
              }
              const { text, actions } = parseActions(m.content);
              const done = !(streaming && m.id === lastMessage.id);
              return (
                <div key={m.id} className={`msg msg--bot${m.error ? " msg--error" : ""}`}>
                  <div className="msg__bubble">
                    {isTyping ? (
                      <span className="typing" aria-label={`${ASSISTANT_NAME} is typing`}>
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : m.error ? (
                      <>
                        <p className="msg__error-text">
                          <TriangleAlert size={16} aria-hidden="true" /> {m.content}
                        </p>
                        <button className="btn btn--ghost btn--sm" onClick={retry}>
                          Try again
                        </button>
                      </>
                    ) : (
                      renderRich(text)
                    )}
                    {m.stopped && <p className="msg__note">Stopped.</p>}
                  </div>

                  {done && actions.length > 0 && (
                    <div className="msg__actions">
                      {actions.map((a) =>
                        a === "call" || a === "emergency" ? (
                          <a
                            key={a}
                            className={`btn btn--sm ${a === "emergency" ? "btn--alert" : "btn--ghost"}`}
                            href={a === "call" ? company.phoneHref : company.emergencyPhoneHref}
                          >
                            <Phone size={14} aria-hidden="true" /> {ACTIONS[a]}
                          </a>
                        ) : (
                          <button
                            key={a}
                            className={`btn btn--sm ${a === "book" ? "btn--primary" : "btn--ghost"}`}
                            onClick={() => runAction(a)}
                          >
                            {a === "book" ? (
                              <CalendarCheck size={14} aria-hidden="true" />
                            ) : a === "estimate" ? (
                              <Calculator size={14} aria-hidden="true" />
                            ) : (
                              <CreditCard size={14} aria-hidden="true" />
                            )}{" "}
                            {ACTIONS[a]}
                          </button>
                        )
                      )}
                    </div>
                  )}

                  {done && m.id !== "welcome" && !m.error && text && (
                    <div className="msg__meta">
                      <time className="msg__time">{timeLabel(m.time)}</time>
                      <button
                        className={`msg__rate${m.feedback === "up" ? " is-on" : ""}`}
                        onClick={() => rate(m.id, "up")}
                        aria-label="Helpful"
                        aria-pressed={m.feedback === "up"}
                      >
                        <ThumbsUp size={13} />
                      </button>
                      <button
                        className={`msg__rate${m.feedback === "down" ? " is-on" : ""}`}
                        onClick={() => rate(m.id, "down")}
                        aria-label="Not helpful"
                        aria-pressed={m.feedback === "down"}
                      >
                        <ThumbsDown size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {showSuggestions && (
              <div className="chat__suggestions" aria-label="Suggested questions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="chip chip--light" onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            className="chat__compose"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <label htmlFor="chat-input" className="sr-only">
              Message {ASSISTANT_NAME}
            </label>
            <textarea
              id="chat-input"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_INPUT}
              placeholder="Type your question…"
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={onKeyDown}
            />
            {streaming ? (
              <button type="button" className="chat__send chat__send--stop" onClick={stop} aria-label="Stop generating">
                <Square size={14} fill="currentColor" />
              </button>
            ) : (
              <button type="submit" className="chat__send" disabled={!input.trim()} aria-label="Send message">
                <Send size={18} />
              </button>
            )}
          </form>
          <p className="chat__disclaimer">
            {input.length > MAX_INPUT - 200
              ? `${MAX_INPUT - input.length} characters left`
              : "AI answers can be wrong. Prices are confirmed in your written quote."}
          </p>
        </section>
      )}
    </div>
  );
}
