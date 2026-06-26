import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";

const STORAGE_KEY = "ai-armory:reduced-motion:v1";

type PreferencesContextValue = {
  /** When true, animations and transitions are minimized across the app. */
  reducedMotion: boolean;
  setReducedMotion: (value: boolean) => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used within PreferencesProvider");
  return ctx;
}

function getInitialReducedMotion(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) return stored === "1";
  } catch {
    /* localStorage unavailable */
  }
  // No saved choice yet — honor the OS-level accessibility preference.
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [reducedMotion, setReducedMotionState] = useState<boolean>(getInitialReducedMotion);

  // Apply the preference globally via a root class (drives the CSS in index.css).
  // useLayoutEffect runs before paint, avoiding a first-frame animation flash.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("reduce-motion", reducedMotion);
  }, [reducedMotion]);

  const setReducedMotion = useCallback((value: boolean) => {
    setReducedMotionState(value);
    try {
      localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <PreferencesContext.Provider value={{ reducedMotion, setReducedMotion }}>
      <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
        {children}
      </MotionConfig>
    </PreferencesContext.Provider>
  );
}
