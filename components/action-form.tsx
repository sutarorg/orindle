'use client';
import { createContext, startTransition, useActionState, useContext, useEffect, useRef } from 'react';

const Pending = createContext(false);

export type ActionState = { ok?: boolean; message?: string };

export function SubmitButton({ children, className = 'button button-lime', name, value }: { children: React.ReactNode; className?: string; name?: string; value?: string }) {
  const pending = useContext(Pending);
  return <button type="submit" className={className} disabled={pending} aria-busy={pending} name={name} value={value}>{pending ? 'Working…' : children}</button>;
}

/** Keeps what the user typed when the server rejects the form. */
export function ActionForm({ action, children, className = 'form-fields', hidden = {}, resetOnSuccess = false }: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>; children: React.ReactNode; className?: string;
  hidden?: Record<string, string>; resetOnSuccess?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, {} as ActionState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (resetOnSuccess && state.ok) ref.current?.reset(); }, [state, resetOnSuccess]);
  return <Pending.Provider value={pending}><form ref={ref} className={className} method="post" onSubmit={(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    startTransition(() => dispatch(data));
  }}>
    {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
    {children}
    <p className={state.message ? `form-message ${state.ok ? 'form-message-ok' : 'form-message-error'}` : 'sr-only'} role={state.ok === false ? 'alert' : 'status'} aria-live="polite">{state.message}</p>
  </form></Pending.Provider>;
}
