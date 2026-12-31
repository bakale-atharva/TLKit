"use client";

import { Show, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { createContext, use, useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { CLERK_ENABLED } from "@/lib/clerk";
import { cn } from "@/lib/utils";
import {
  readStoredVoice,
  saveVoiceProfile,
  useVoiceProfile,
  type StoredVoice,
} from "@/modules/humanizer/profile/store";
import type { VoiceProfile } from "@/modules/humanizer/profile/types";
import { MAX_PROFILE_BYTES, validateVoiceProfile } from "@/modules/humanizer/profile/validate";

function sameTable(
  a: Partial<Record<string, number>>,
  b: Partial<Record<string, number>>,
): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    if ((a[key] ?? 0) !== (b[key] ?? 0)) return false;
  }
  return true;
}

function sameProfile(a: VoiceProfile, b: VoiceProfile): boolean {
  return (
    a.version === b.version &&
    a.words === b.words &&
    a.sentences === b.sentences &&
    a.sentenceLength.mean === b.sentenceLength.mean &&
    a.sentenceLength.sd === b.sentenceLength.sd &&
    a.contractionRate === b.contractionRate &&
    a.dashRate === b.dashRate &&
    sameTable(a.openers, b.openers) &&
    sameTable(a.plainWords, b.plainWords)
  );
}

function byteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

export type VoiceSyncState = {
  signedIn: boolean;
  isLoaded: boolean;
  busy: boolean;
  hasConflict: boolean;
  remoteProfile: VoiceProfile | null;
  remoteInvalidError: string | null;
  status: string;
  error: string | null;
  pushProfile: (profile: VoiceProfile | null) => Promise<void>;
  acceptRemote: () => void;
};

const VoiceSyncContext = createContext<VoiceSyncState | null>(null);

export function useVoiceSync(): VoiceSyncState | null {
  return use(VoiceSyncContext);
}

function SignedInSyncBridge({
  onVoiceChange,
  children,
}: {
  onVoiceChange: (next: StoredVoice) => void;
  children: React.ReactNode;
}) {
  const { user, isLoaded } = useUser();
  const stored = useVoiceProfile();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const pulledOnce = useRef(false);

  const rawRemote = user?.unsafeMetadata?.tlkitVoiceProfile;
  const hasRemote = rawRemote !== undefined && rawRemote !== null;
  const checkedRemote = hasRemote ? validateVoiceProfile(rawRemote) : null;
  const remoteProfile = checkedRemote?.ok ? checkedRemote.profile : null;
  const remoteInvalidError =
    checkedRemote !== null && !checkedRemote.ok ? checkedRemote.error : null;
  const localProfile = stored.source === "custom" ? stored.profile : null;

  const hasConflict =
    isLoaded &&
    localProfile !== null &&
    remoteProfile !== null &&
    !sameProfile(localProfile, remoteProfile);

  useEffect(() => {
    if (!isLoaded || pulledOnce.current) return;
    if (localProfile === null && remoteProfile !== null) {
      pulledOnce.current = true;
      saveVoiceProfile(remoteProfile);
      onVoiceChange(readStoredVoice());
    }
  }, [isLoaded, localProfile, onVoiceChange, remoteProfile]);

  async function pushProfile(profile: VoiceProfile | null) {
    if (!user) return;
    if (profile !== null && byteLength(profile) > MAX_PROFILE_BYTES) {
      setError("Profile exceeds the 6 KB sync cap and was not uploaded.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          tlkitVoiceProfile: profile,
        },
      });
      setStatus(
        profile === null
          ? "Cleared synced profile from your account."
          : "Synced voice profile to your account.",
      );
    } catch {
      setError("Could not sync profile to your account. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function acceptRemote() {
    if (remoteProfile === null) return;
    saveVoiceProfile(remoteProfile);
    setError(null);
    setStatus("Loaded voice profile from your account.");
    onVoiceChange(readStoredVoice());
  }

  return (
    <VoiceSyncContext
      value={{
        signedIn: true,
        isLoaded,
        busy,
        hasConflict,
        remoteProfile,
        remoteInvalidError,
        status,
        error,
        pushProfile,
        acceptRemote,
      }}
    >
      {children}
    </VoiceSyncContext>
  );
}

export function VoiceSyncProvider({
  onVoiceChange,
  children,
}: {
  onVoiceChange: (next: StoredVoice) => void;
  children: React.ReactNode;
}) {
  if (!CLERK_ENABLED) return children;
  return (
    <>
      <Show when="signed-out">{children}</Show>
      <Show when="signed-in">
        <SignedInSyncBridge onVoiceChange={onVoiceChange}>{children}</SignedInSyncBridge>
      </Show>
    </>
  );
}

export function VoiceSyncConflict({ stored }: { stored: StoredVoice }) {
  const sync = useVoiceSync();
  if (!CLERK_ENABLED || sync === null || !sync.signedIn || !sync.isLoaded || !sync.hasConflict) {
    return null;
  }
  const localProfile = stored.source === "custom" ? stored.profile : null;
  if (localProfile === null || sync.remoteProfile === null) return null;

  return (
    <div className="border-b border-rule p-4">
      <div className="border border-foreground p-3">
        <p className="text-[14px] font-medium">Choose which voice profile to keep</p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          This browser and your account hold different profiles.
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px] text-muted-foreground">
          <div>
            <dt className="signal-label">This browser</dt>
            <dd className="data mt-1 text-foreground">
              {localProfile.words}W · {localProfile.sentences}S
            </dd>
          </div>
          <div>
            <dt className="signal-label">Account</dt>
            <dd className="data mt-1 text-foreground">
              {sync.remoteProfile.words}W · {sync.remoteProfile.sentences}S
            </dd>
          </div>
        </dl>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            disabled={sync.busy}
            onClick={() => void sync.pushProfile(localProfile)}
          >
            Keep browser
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={sync.busy}
            onClick={sync.acceptRemote}
          >
            Use account
          </Button>
        </div>
      </div>
    </div>
  );
}

export function VoiceSyncSection({ stored }: { stored: StoredVoice }) {
  const sync = useVoiceSync();
  if (!CLERK_ENABLED) return null;

  if (sync === null || !sync.signedIn) {
    return (
      <div className="border-t border-rule p-4">
        <p className="signal-label mb-3">Account sync</p>
        <p className="text-[13px] leading-5 text-muted-foreground">
          Sign in if you want to sync your voice profile across devices. Your text is never stored.
        </p>
        <Link
          href="/sign-in"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3 rounded-none")}
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (!sync.isLoaded) {
    return (
      <div className="border-t border-rule p-4">
        <p className="signal-label mb-3">Account sync</p>
        <p className="text-[13px] text-muted-foreground">Checking account sync...</p>
      </div>
    );
  }

  const localProfile = stored.source === "custom" ? stored.profile : null;

  return (
    <div className="border-t border-rule p-4">
      <p className="signal-label mb-3">Account sync</p>
      <div className="space-y-3">
        <p className="text-[13px] leading-5 text-muted-foreground">
          Signed in. Only your voice profile numbers sync with your account (6 KB max), never your
          writing or samples.
        </p>

        {sync.remoteInvalidError !== null && (
          <p role="alert" className="border border-destructive px-3 py-2 text-[13px] text-destructive">
            Account profile failed validation ({sync.remoteInvalidError}) and was ignored.
          </p>
        )}

        {sync.hasConflict && (
          <p className="data text-[11px] text-foreground uppercase">
            Account sync · Resolve conflict above
          </p>
        )}

        {!sync.hasConflict && localProfile !== null && sync.remoteProfile === null && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={sync.busy}
            onClick={() => void sync.pushProfile(localProfile)}
          >
            Sync to account
          </Button>
        )}

        {!sync.hasConflict && localProfile !== null && sync.remoteProfile !== null && (
          <p className="data text-[11px] text-muted-foreground uppercase">
            Account sync · Up to date
          </p>
        )}

        {sync.error !== null && (
          <p role="alert" className="border border-destructive px-3 py-2 text-[13px] text-destructive">
            {sync.error}
          </p>
        )}
        {sync.status !== "" && (
          <p role="status" className="text-[13px] text-muted-foreground">
            {sync.status}
          </p>
        )}
      </div>
    </div>
  );
}
