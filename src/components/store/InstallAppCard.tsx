import { useEffect, useState } from "react";
import { Share, Smartphone, X } from "lucide-react";
import { cn } from "@/lib/utils";

const DISMISS_KEY = "joyfarma.installDismissed.v1";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * "Joyfarma no seu ecrã inicial": shown only when the phone can actually add
 * the store (Android install prompt, or iPhone Safari instructions), never when
 * already installed or after the visitor closed it.
 */
export function InstallAppCard({ className }: { className?: string }) {
  const [mode, setMode] = useState<"none" | "prompt" | "ios">("none");
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(DISMISS_KEY)) return;
    } catch {
      /* ignore */
    }
    if (window.self !== window.top) return;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
    if (isIos && isSafari) setMode("ios");

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallPromptEvent);
      setMode("prompt");
    };
    const onInstalled = () => setMode("none");
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setMode("none");
  };

  if (mode === "none") return null;

  return (
    <section aria-label="Adicionar ao ecrã inicial" className={cn("container-page", className)}>
      <div className="relative flex items-center gap-4 rounded-2xl border bg-card p-4 pr-12 animate-fade-up md:p-5 md:pr-14">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Smartphone className="h-6 w-6" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-base font-semibold">A Joyfarma no seu ecrã inicial</h2>
          {mode === "ios" ? (
            <p className="mt-0.5 text-sm text-muted-foreground">
              Toque em <Share className="inline h-4 w-4 align-text-bottom" aria-label="Partilhar" /> e depois em
              «Adicionar ao ecrã principal».
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-muted-foreground">Abra a farmácia com um toque, como uma aplicação.</p>
          )}
          {mode === "prompt" && deferred && (
            <button
              type="button"
              onClick={async () => {
                await deferred.prompt();
                const choice = await deferred.userChoice;
                if (choice.outcome === "accepted") setMode("none");
                setDeferred(null);
              }}
              className="mt-3 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-deep"
            >
              Adicionar ao ecrã inicial
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar"
          className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </section>
  );
}
