"use client";

import { useEffect, useRef, useState } from "react";
import { AUNT_MAY_LINES } from "@/lib/data";

interface Toast {
  id: number;
  msg: string;
  hiding?: boolean;
}

export default function AuntMayToasts() {
  const [toast, setToast] = useState<Toast | null>(null);
  const lastIndex = useRef(-1);
  const idRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const pickLine = () => {
      let i;
      do {
        i = Math.floor(Math.random() * AUNT_MAY_LINES.length);
      } while (i === lastIndex.current && AUNT_MAY_LINES.length > 1);
      lastIndex.current = i;
      return AUNT_MAY_LINES[i];
    };

    const showToast = () => {
      idRef.current += 1;
      const id = idRef.current;
      setToast({ id, msg: pickLine() });
      setTimeout(() => {
        if (cancelled) return;
        setToast((t) => (t && t.id === id ? { ...t, hiding: true } : t));
        setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 400);
      }, 7000);
    };

    const schedule = () => {
      const delay = 24000 + Math.random() * 20000;
      timeoutRef.current = setTimeout(() => {
        if (cancelled) return;
        showToast();
        schedule();
      }, delay);
    };
    const timeoutRef = { current: setTimeout(schedule, 9000) as ReturnType<typeof setTimeout> };

    return () => {
      cancelled = true;
      clearTimeout(timeoutRef.current);
    };
  }, []);

  const dismiss = () => {
    if (!toast) return;
    const id = toast.id;
    setToast({ ...toast, hiding: true });
    setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 400);
  };

  return (
    <div className="sm-toast-root" aria-live="polite">
      {toast && (
        <div className={`sm-may-toast${toast.hiding ? " hide" : " show"}`}>
          <img className="sm-may-avatar" src="/assets/auntmay.jpg" alt="Aunt May" />
          <div className="sm-may-body">
            <div className="sm-may-name">Aunt May</div>
            <div className="sm-may-msg">{toast.msg}</div>
          </div>
          <button className="sm-may-close" aria-label="dismiss" onClick={dismiss}>
            &times;
          </button>
        </div>
      )}
    </div>
  );
}
