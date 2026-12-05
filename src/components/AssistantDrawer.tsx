import { useState } from 'react';
import { ArrowRight, Send, Sparkles, X } from 'lucide-react';
import { api } from '../services/api';

interface AssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  onViewOpportunity: (id: string) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  items?: Array<{ id: string; title: string; organization: string; deadline: string; type: string }>;
}

const SAMPLE_PROMPTS = [
  'Show scholarships closing this month.',
  'Which opportunities are relevant to AI students?',
  'Show women-in-tech programs.',
  'Why was this opportunity recommended?',
];

export function AssistantDrawer({ open, onClose, onViewOpportunity }: AssistantDrawerProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hello! I am the SheScholar Assistant. Ask me about verified scholarships, closing deadlines, AI opportunities, or required documents—I answer strictly from our verified database.',
    },
  ]);

  if (!open) return null;

  async function ask(questionText: string) {
    const q = questionText.trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const res = await api.askAssistant(q);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.answer, items: res.matchedOpportunities },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: "I couldn't verify that information right now. Please check the official source.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#181424]/40 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="SheScholar Assistant">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#E6E2EE]">
        <div className="flex items-center justify-between border-b border-[#E6E2EE] px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#4A1D6B]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#181424]">SheScholar Assistant</h2>
              <p className="text-[11px] text-[#524C63]">Grounded strictly in verified database records</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="rounded-lg p-1.5 text-[#524C63] hover:bg-[#FAF9FC] hover:text-[#181424]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => void ask(p)}
                className="rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] px-2.5 py-1 text-left text-[11px] font-medium text-[#4A1D6B] hover:border-[#4A1D6B]"
              >
                {p}
              </button>
            ))}
          </div>

          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-3.5 text-sm ${
                m.role === 'user'
                  ? 'ml-8 bg-[#4A1D6B] text-white'
                  : 'mr-4 border border-[#E6E2EE] bg-[#FAF9FC] text-[#181424]'
              }`}
            >
              <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
              {m.items && m.items.length > 0 && (
                <div className="mt-3 space-y-2">
                  {m.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewOpportunity(item.id);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#E6E2EE] bg-white p-2.5 text-left text-xs hover:border-[#4A1D6B]"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[#181424]">{item.title}</div>
                        <div className="text-[#524C63]">
                          {item.type} · Deadline {item.deadline}
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#4A1D6B]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && <div className="text-xs text-[#524C63]">Checking verified database...</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
          className="flex items-center gap-2 border-t border-[#E6E2EE] p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about deadlines, AI fellowships, documents..."
            className="flex-1 rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm focus:border-[#4A1D6B] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            aria-label="Send question"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4A1D6B] text-white hover:bg-[#381453] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
