import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { type Registration, type DemoResult } from "@/lib/workshop";
type Session = { registration: Registration | null; result: DemoResult | null };
const Context = createContext<{ session: Session; ready: boolean; saveRegistration: (data: Registration) => void; saveResult: (data: DemoResult) => void } | null>(null);
const empty: Session = { registration: null, result: null };
export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(empty);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const stored = sessionStorage.getItem("candle-jar-demo"); if (stored) setSession(JSON.parse(stored) as Session); } catch { /* A fresh session is safe when browser storage is unavailable. */ }
    setReady(true);
  }, []);
  function save(next: Session) { setSession(next); try { sessionStorage.setItem("candle-jar-demo", JSON.stringify(next)); } catch { /* The current tab can still complete the demo. */ } }
  return <Context.Provider value={{ session, ready, saveRegistration: (registration) => save({ registration, result: null }), saveResult: (result) => save({ ...session, result }) }}>{children}</Context.Provider>;
}
export function useRegistration() { const value = useContext(Context); if (!value) throw new Error("Registration context is required"); return value; }
