"use client";

import { DownloadIcon, RotateCcwIcon, UploadIcon, UserIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Overlay, OverlayContent } from "@/components/ui/overlay";
import { DEFAULT_VOICE } from "@/modules/humanizer/profile/default";
import { learnVoice, MIN_SAMPLE_WORDS } from "@/modules/humanizer/profile/learn";
import {
  importVoiceProfile,
  readStoredVoice,
  resetVoiceProfile,
  saveVoiceProfile,
  type StoredVoice,
} from "@/modules/humanizer/profile/store";
import { exportVoiceProfile } from "@/modules/humanizer/profile/validate";
import { useVoiceSync, VoiceSyncConflict, VoiceSyncSection } from "./voice-sync";

function countWords(text: string): number {
  return text.trim().length === 0 ? 0 : text.trim().split(/\s+/).length;
}

export function VoicePanel({
  stored,
  onVoiceChange,
}: {
  stored: StoredVoice;
  onVoiceChange: (next: StoredVoice) => void;
}) {
  const sync = useVoiceSync();
  const [open, setOpen] = useState(false);
  const [samples, setSamples] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const sampleRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const { profile, source } = stored;
  const sampleWords = countWords(samples);
  const leanShare =
    source === "custom" && profile.words < MIN_SAMPLE_WORDS
      ? Math.round((1 - profile.words / MIN_SAMPLE_WORDS) * 100)
      : 0;

  function handleLearn(event: React.FormEvent) {
    event.preventDefault();
    if (samples.trim().length === 0) {
      setError("Paste some of your writing first.");
      sampleRef.current?.focus();
      return;
    }
    const learned = learnVoice(samples);
    if (learned.words === 0) {
      setError("Could not find any words in that sample.");
      sampleRef.current?.focus();
      return;
    }
    saveVoiceProfile(learned);
    setSamples("");
    setError(null);
    setStatus(
      learned.words < MIN_SAMPLE_WORDS
        ? `Learned from ${learned.words} words (${learned.sentences} sentences). Leaning on the default voice until ${MIN_SAMPLE_WORDS} words. Samples discarded.`
        : `Learned from ${learned.words} words (${learned.sentences} sentences). Samples discarded.`,
    );
    if (sync?.signedIn && !sync.hasConflict) {
      void sync.pushProfile(learned);
    }
    onVoiceChange(readStoredVoice());
  }

  function handleExport() {
    const json = exportVoiceProfile(profile);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "tlkit-voice-profile.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setError(null);
    setStatus("Exported voice profile JSON.");
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file === undefined) return;
    try {
      const raw = await file.text();
      const result = importVoiceProfile(raw);
      if (!result.ok) {
        setError(result.error);
        setStatus("");
        return;
      }
      setError(null);
      setStatus(
        `Imported voice profile (${result.profile.words.toLocaleString("en-US")} words).`,
      );
      if (sync?.signedIn && !sync.hasConflict) {
        void sync.pushProfile(result.profile);
      }
      onVoiceChange(readStoredVoice());
    } catch {
      setError("Could not read that file.");
    }
  }

  function handleReset() {
    resetVoiceProfile();
    setError(null);
    setStatus("Reset to Atharva's default voice.");
    if (sync?.signedIn) {
      void sync.pushProfile(null);
    }
    onVoiceChange({ profile: DEFAULT_VOICE, source: "default" });
  }

  return (
    <Overlay open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <UserIcon aria-hidden />
        <span>Voice</span>
        <span className="data text-[11px] text-muted-foreground uppercase">
          {sync?.hasConflict ? "Conflict" : source === "custom" ? "Custom" : "Default"}
        </span>
      </Button>

      <OverlayContent
        side="right"
        title="Voice profile"
        description="Learned in your browser. Samples are discarded right away."
        className="max-w-md"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <VoiceSyncConflict stored={stored} />
          <div className="p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="signal-label">
                Active: {source === "custom" ? "Custom" : "Default (Atharva)"}
              </span>
              <span className="data text-[11px] text-muted-foreground">
                {profile.words.toLocaleString("en-US")}W · {profile.sentences}S
              </span>
            </div>

            <dl className="mt-3 grid grid-cols-2 border border-rule">
              <div className="border-r border-b border-rule p-3">
                <dt className="signal-label">Avg sentence</dt>
                <dd className="data mt-2 text-[20px] leading-none">
                  {profile.sentenceLength.mean.toFixed(1)}W
                </dd>
              </div>
              <div className="border-b border-rule p-3">
                <dt className="signal-label">Spread (SD)</dt>
                <dd className="data mt-2 text-[20px] leading-none">
                  {profile.sentenceLength.sd.toFixed(1)}W
                </dd>
              </div>
              <div className="border-r border-rule p-3">
                <dt className="signal-label">Contractions</dt>
                <dd className="data mt-2 text-[20px] leading-none">
                  {Math.round(profile.contractionRate * 100)}%
                </dd>
              </div>
              <div className="p-3">
                <dt className="signal-label">Dashes / sent</dt>
                <dd className="data mt-2 text-[20px] leading-none">
                  {profile.dashRate.toFixed(2)}
                </dd>
              </div>
            </dl>

            {leanShare > 0 && (
              <p className="mt-3 border border-rule px-3 py-2 text-[13px] text-muted-foreground">
                This sample has {profile.words} words (under {MIN_SAMPLE_WORDS}), so it leans{" "}
                {leanShare}% on the default voice.
              </p>
            )}
          </div>

          <form onSubmit={handleLearn} className="border-t border-rule p-4">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="voice-samples" className="signal-label cursor-pointer">
                Paste writing samples
              </label>
              <span className="data text-[11px] text-muted-foreground">
                {sampleWords} words · {sampleWords >= MIN_SAMPLE_WORDS ? "ready" : `${MIN_SAMPLE_WORDS}+ best`}
              </span>
            </div>
            <textarea
              ref={sampleRef}
              id="voice-samples"
              value={samples}
              onChange={(event) => {
                setSamples(event.target.value);
                if (error !== null) setError(null);
              }}
              rows={6}
              placeholder="Paste emails, posts, or notes you wrote. Only totals and ordinary word counts are stored."
              aria-invalid={error !== null || undefined}
              className="mt-2 w-full resize-y border border-input bg-background px-3 py-2 text-[14px] leading-6 outline-none placeholder:text-muted-foreground focus:border-ring pointer-coarse:text-[16px]"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <Button type="submit">Learn voice</Button>
              {samples.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSamples("")}
                >
                  Clear
                </Button>
              )}
            </div>
          </form>

          <div className="border-t border-rule p-4">
            <p className="signal-label">Manage profile</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={handleExport}>
                <DownloadIcon aria-hidden />
                Export JSON
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
              >
                <UploadIcon aria-hidden />
                Import JSON
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                aria-label="Import voice profile JSON file"
                onChange={handleFileChange}
                className="sr-only"
              />
              {source === "custom" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="border-destructive/50 text-destructive hover:border-destructive hover:bg-destructive hover:text-background"
                >
                  <RotateCcwIcon aria-hidden />
                  Reset to default
                </Button>
              )}
            </div>

            {error !== null && (
              <p
                role="alert"
                className="mt-3 border border-destructive px-3 py-2 text-[13px] text-destructive"
              >
                {error}
              </p>
            )}

            <div role="status" aria-live="polite" className="mt-3 min-h-5 text-[13px] text-muted-foreground">
              {status}
            </div>
          </div>

          <VoiceSyncSection stored={stored} />
        </div>
      </OverlayContent>
    </Overlay>
  );
}
