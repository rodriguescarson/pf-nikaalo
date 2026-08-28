"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/useT";
import { Icon } from "@/components/Icon";
import { getRecognition, VOICE_LANGS, type SpeechRecognitionLike } from "@/lib/speech";

/** Speak in any of the listed Indian languages; the transcript is handed back via onText.
 * Renders nothing when the browser has no SpeechRecognition, so it degrades cleanly. */
export function VoiceInput({ defaultLang = "hi-IN", onText }: { defaultLang?: string; onText: (text: string) => void }) {
  const t = useT();
  const [supported, setSupported] = useState<boolean | null>(null);
  const [lang, setLang] = useState(defaultLang);
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => setSupported(Boolean(getRecognition())), []);

  function toggle() {
    const Rec = getRecognition();
    if (!Rec) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new Rec();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      setListening(false);
      if (text) onText(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  if (supported === false) return null;

  return (
    <div className="inline-flex items-center gap-1.5">
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        aria-label={t("voice.language")}
        className="rounded-full border border-ink/20 bg-paper px-2.5 py-1.5 text-sm text-ink-2"
      >
        {VOICE_LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={listening}
        aria-label={listening ? t("voice.stop") : t("voice.speak")}
        className={`tap inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 t-label text-sm ${listening ? "bg-cloth text-white" : "border border-ink/20 text-ink hover:bg-paper-2"}`}
      >
        <Icon name="mic" size={16} /> {listening ? t("voice.listening") : t("voice.speak")}
      </button>
    </div>
  );
}
