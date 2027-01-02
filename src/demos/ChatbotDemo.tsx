import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { answer, type HelpEntry } from './answer';
import { Brand, Btn, DemoShell, ui } from './kit';
import type { Theme } from './theme';

export interface ChatbotConfig {
  brand: string;
  icon: string;
  theme: Theme;
  greeting: string;
  help: HelpEntry[];
  suggestions: string[];
  /** What the assistant does when it has no answer, e.g. "raised a support ticket". */
  handover: string;
}

interface Message {
  from: 'you' | 'bot';
  text: string;
}

/**
 * A simulated assistant. There is no AI model here: each question is matched by keyword against the
 * config's small help file, and the reply is revealed word by word the way a streamed model answer would
 * be. A production build replaces `answer()` with a call to an LLM API grounded in the client's documents.
 */
export default function ChatbotDemo({ config }: { config: ChatbotConfig }) {
  const [messages, setMessages] = useState<Message[]>([{ from: 'bot', text: config.greeting }]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState<string | null>(null);
  const tickets = useRef(4210);
  const timer = useRef<number | undefined>(undefined);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearInterval(timer.current), []);
  useEffect(() => {
    const log = end.current?.parentElement;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, streaming]);

  function ask(question: string) {
    const text = question.trim();
    if (!text || streaming !== null) return;
    setInput('');
    setMessages((m) => [...m, { from: 'you', text }]);
    const words = answer(config.help, text, config.handover, (tickets.current += 1)).split(' ');
    let shown = 0;
    setStreaming('');
    timer.current = window.setInterval(() => {
      shown += 1;
      if (shown >= words.length) {
        window.clearInterval(timer.current);
        setStreaming(null);
        setMessages((m) => [...m, { from: 'bot', text: words.join(' ') }]);
      } else {
        setStreaming(words.slice(0, shown).join(' '));
      }
    }, 35);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  const bubble = (m: Message, key: string | number) => (
    <div key={key} className={`flex ${m.from === 'you' ? 'justify-end' : 'justify-start'}`}>
      <p
        className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
          m.from === 'you'
            ? 'bg-[var(--brand)] text-[var(--on-brand)]'
            : 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
        }`}
      >
        <span className="sr-only">{m.from === 'you' ? 'You: ' : 'Assistant: '}</span>
        {m.text}
      </p>
    </div>
  );

  return (
    <DemoShell
      theme={config.theme}
      note="Simulated assistant: replies come from a small sample help file. No AI model is connected in this demo."
    >
      <div className="mx-auto max-w-2xl p-4">
        <header className="flex items-center gap-2">
          <span aria-hidden="true" className="text-2xl">
            {config.icon}
          </span>
          <Brand theme={config.theme}>{config.brand}</Brand>
        </header>
        <div
          role="log"
          aria-label="Conversation"
          tabIndex={0}
          className="mt-3 flex h-80 flex-col gap-2 overflow-y-auto rounded-xl border border-[var(--soft)] bg-[var(--accent)] p-3"
        >
          {messages.map((m, i) => bubble(m, i))}
          {streaming !== null && bubble({ from: 'bot', text: streaming || '…' }, 'streaming')}
          <div ref={end} aria-hidden="true" />
        </div>
        <div role="group" aria-label="Suggested questions" className="mt-3 flex flex-wrap gap-2">
          {config.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={streaming !== null}
              onClick={() => ask(s)}
              className={`disabled:opacity-50 ${ui.chip(false)}`}
            >
              {s}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <label className="flex-1">
            <span className="sr-only">Your question</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question"
              className={ui.input}
            />
          </label>
          <Btn type="submit" disabled={streaming !== null || !input.trim()}>
            <Send aria-hidden size={16} />
            Send
          </Btn>
        </form>
      </div>
    </DemoShell>
  );
}
