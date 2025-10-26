"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Send, StopCircle, Sparkles, Settings, ShieldAlert } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

type Message = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
};

function cx(...inputs: (string | undefined | false)[]) {
  return twMerge(clsx(inputs));
}

type WebSpeechRecognition = any;

function useSpeech() {
  const recognitionRef = useRef<WebSpeechRecognition | null>(null);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");

  useEffect(() => {
    const SpeechRecognitionImpl =
      (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognitionImpl) return;
    const r: WebSpeechRecognition = new SpeechRecognitionImpl();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";
    r.onresult = (e: any) => {
      let finalText = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const transcript = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += transcript + " ";
        else interimText += transcript;
      }
      if (finalText) {
        const event = new CustomEvent("speech-final", { detail: finalText.trim() });
        window.dispatchEvent(event);
      }
      setInterim(interimText);
    };
    r.onend = () => setListening(false);
    recognitionRef.current = r;
    return () => {
      r.abort();
      recognitionRef.current = null;
    };
  }, []);

  const start = () => {
    if (!recognitionRef.current) return;
    setInterim("");
    setListening(true);
    recognitionRef.current.start();
  };
  const stop = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  return { start, stop, listening, interim };
}

function speak(text: string, voiceName?: string) {
  if (typeof window === "undefined") return;
  const utterance = new SpeechSynthesisUtterance(text);
  if (voiceName) {
    const v = speechSynthesis.getVoices().find((x) => x.name === voiceName);
    if (v) utterance.voice = v;
  }
  speechSynthesis.speak(utterance);
}

function AssistantHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2" aria-label="App title">
          <Sparkles className="h-5 w-5 text-indigo-500" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-wide text-zinc-700">Agentic Assistant</span>
        </div>
        <button
          onClick={onOpenSettings}
          className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          aria-label="Open settings"
        >
          <Settings className="h-4 w-4" aria-hidden="true" /> Settings
        </button>
      </div>
    </header>
  );
}

function SettingsSheet({
  open,
  onClose,
  settings,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSave: (s: UserSettings) => void;
}) {
  const [local, setLocal] = useState(settings);
  useEffect(() => setLocal(settings), [settings]);
  const voices = useMemo(() => (typeof window !== "undefined" ? speechSynthesis.getVoices() : []), []);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className={cx(
        "fixed inset-0 z-40 hidden items-center justify-center p-4 sm:p-6",
        open && "flex"
      )}
    >
      <div className="absolute inset-0 bg-black/40" aria-hidden="true" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="settings-title" className="text-lg font-semibold text-zinc-800">
          Personalization
        </h2>
        <p className="mt-1 text-sm text-zinc-600">Customize voice, personality, and code preferences.</p>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(local);
            onClose();
          }}
        >
          <div>
            <label className="block text-sm font-medium text-zinc-700">Assistant personality</label>
            <select
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={local.personality}
              onChange={(e) => setLocal({ ...local, personality: e.target.value as any })}
            >
              <option value="helpful">Helpful</option>
              <option value="concise">Concise</option>
              <option value="friendly">Friendly</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-700">Voice</label>
              <select
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={local.voiceName ?? ""}
                onChange={(e) => setLocal({ ...local, voiceName: e.target.value })}
              >
                <option value="">Default</option>
                {voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700">Preferred languages</label>
              <input
                type="text"
                placeholder="e.g., TypeScript, Python"
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={local.preferredLanguages.join(", ")}
                onChange={(e) =>
                  setLocal({ ...local, preferredLanguages: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
                }
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white shadow hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

type UserSettings = {
  personality: "helpful" | "concise" | "friendly";
  voiceName?: string;
  preferredLanguages: string[];
};

function DisclaimerBanner() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <div className="mt-3 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900" role="note" aria-live="polite">
        <ShieldAlert className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
        <p className="text-xs leading-relaxed">
          APK modification guidance is for educational purposes only. Modifying apps may break functionality or violate terms and laws. Proceed responsibly—never distribute modified apps without rights, and avoid security risks.
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([{
    id: crypto.randomUUID(),
    role: "assistant",
    content: "Hi! I can help with tasks, code, APK guidance, and general knowledge. Press the mic or type to begin.",
  }]);
  const [input, setInput] = useState("");
  const [processing, setProcessing] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({ personality: "helpful", preferredLanguages: ["TypeScript", "Python"] });
  const { start, stop, listening, interim } = useSpeech();
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFinal = (e: any) => {
      const text = e.detail as string;
      setInput((prev) => (prev ? prev + " " : "") + text);
    };
    window.addEventListener("speech-final", onFinal);
    return () => window.removeEventListener("speech-final", onFinal);
  }, []);

  useEffect(() => {
    logRef.current?.lastElementChild?.scrollIntoView({ behavior: "smooth" });
  }, [messages, processing, interim]);

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    const myMsg: Message = { id: crypto.randomUUID(), role: "user", content: text };
    setMessages((m) => [...m, myMsg]);
    setInput("");
    setProcessing(true);

    // Simple intent routing stub (client-only)
    const reply = await routeAndRespond(text, settings);
    setMessages((m) => [...m, { id: crypto.randomUUID(), role: "assistant", content: reply }]);
    setProcessing(false);
    speak(reply, settings.voiceName);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <AssistantHeader onOpenSettings={() => setSettingsOpen(true)} />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-28 pt-4">
        <DisclaimerBanner />
        <section
          ref={logRef}
          className="mt-4 flex-1 overflow-y-auto rounded-xl border border-zinc-200 bg-white p-3 sm:p-4"
          aria-live="polite"
        >
          {messages.map((m) => (
            <div key={m.id} className={cx("my-2", m.role === "user" ? "text-right" : "text-left")}>
              <div
                className={cx(
                  "inline-block max-w-full whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm sm:text-base",
                  m.role === "user"
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-zinc-100 text-zinc-800"
                )}
              >
                {m.content}
              </div>
            </div>
          ))}
          {interim && listening && (
            <div className="my-2 text-left">
              <div className="inline-block max-w-full rounded-2xl bg-zinc-100 px-3 py-2 text-sm text-zinc-700 opacity-70">
                {interim}
              </div>
            </div>
          )}
          {processing && (
            <div className="my-2 text-left" aria-busy="true">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-zinc-100 px-3 py-2 text-sm text-zinc-700">
                <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-indigo-500" aria-hidden />
                Thinking...
              </div>
            </div>
          )}
        </section>
      </main>

      <form onSubmit={handleSubmit} className="fixed inset-x-0 bottom-0 z-20 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto w-full max-w-5xl px-4 py-3">
          <div className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-sm">
            <button
              type="button"
              onClick={() => (listening ? stop() : start())}
              className={cx(
                "inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
                listening && "border-indigo-500 text-indigo-600 shadow-inner"
              )}
              aria-pressed={listening}
              aria-label={listening ? "Stop voice input" : "Start voice input"}
            >
              {listening ? <StopCircle className="h-5 w-5" aria-hidden="true" /> : <Mic className="h-5 w-5" aria-hidden="true" />}
            </button>
            <input
              aria-label="Message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me to create a task, write code, or explain APK changes..."
              className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500 disabled:opacity-50"
              aria-disabled={processing}
            >
              <Send className="h-4 w-4" aria-hidden="true" /> Send
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-zinc-500">Press the mic and speak. Your voice input stays in your browser.</p>
        </div>
      </form>

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} settings={settings} onSave={setSettings} />
    </div>
  );
}

async function routeAndRespond(text: string, settings: UserSettings): Promise<string> {
  const lower = text.toLowerCase();
  if (/task|todo|remind|schedule/.test(lower)) {
    return handleTaskCommand(text);
  }
  if (/code|python|javascript|typescript|bug|refactor|improve/.test(lower)) {
    return handleCodeCommand(text, settings);
  }
  if (/apk|android|manifest|permission|smali|dex/.test(lower)) {
    return handleApkCommand(text);
  }
  return handleKnowledge(text);
}

function handleTaskCommand(text: string): string {
  // Very simple natural language parsing demo; extend as needed
  const whenMatch = text.match(/(tomorrow|today|next week|\b\d{1,2}:\d{2}\b)/i);
  const priorityMatch = text.match(/(high|medium|low) priority/i);
  const title = text.replace(/(create|add|make) (a )?task/i, "").trim();
  const when = whenMatch?.[0] ?? "unspecified";
  const priority = priorityMatch?.[0] ?? "normal";
  const saved = { id: crypto.randomUUID(), title, when, priority };
  try {
    const existing = JSON.parse(localStorage.getItem("tasks") || "[]");
    localStorage.setItem("tasks", JSON.stringify([...existing, saved]));
  } catch {}
  return `Created task: "${title || text}" scheduled: ${when} priority: ${priority}`;
}

function handleCodeCommand(text: string, settings: UserSettings): string {
  // Generate simple snippet based on language hints
  const langs = ["typescript", "javascript", "python", "bash"];
  const chosen = langs.find((l) => text.toLowerCase().includes(l)) || settings.preferredLanguages[0]?.toLowerCase() || "typescript";
  if (chosen === "python") {
    return (
      "```python\n" +
      "def greet(name: str) -> str:\n" +
      "    return f'Hello, {name}!'\n\n" +
      "if __name__ == '__main__':\n" +
      "    print(greet('World'))\n" +
      "```"
    );
  }
  if (chosen === "javascript") {
    return (
      "```javascript\n" +
      "export function greet(name) {\n" +
      "  return `Hello, ${name}!`;\n" +
      "}\n\n" +
      "console.log(greet('World'));\n" +
      "```"
    );
  }
  if (chosen === "bash") {
    return (
      "```bash\n" +
      "echo 'Hello, World!'\n" +
      "```"
    );
  }
  return (
    "```ts\n" +
    "export function greet(name: string): string {\n" +
    "  return `Hello, ${name}!`;\n" +
    "}\n\n" +
    "console.log(greet('World'));\n" +
    "```"
  );
}

function handleApkCommand(text: string): string {
  return (
    "Here is a safe, high-level APK modification checklist:\n\n" +
    "1) Unpack APK: use `apktool d app.apk` to decompile resources.\n" +
    "2) Edit manifest: adjust permissions in `AndroidManifest.xml` cautiously.\n" +
    "3) Modify resources: images/strings under `res/`.\n" +
    "4) Smali changes: advanced; consider patching methods responsibly.\n" +
    "5) Rebuild/sign: `apktool b`, then sign with your own keystore.\n" +
    "6) Test on a non-production device.\n\n" +
    "Warnings: altering third-party apps may violate terms and laws. Never bypass security, never distribute modified apps without rights."
  );
}

async function handleKnowledge(text: string): Promise<string> {
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(text)}`);
    if (!res.ok) throw new Error("lookup failed");
    const data = await res.json();
    if (data?.extract) return data.extract;
    return "I couldn't find a concise summary. Try rephrasing your query.";
  } catch {
    return "I had trouble fetching information. Please try again later.";
  }
}

