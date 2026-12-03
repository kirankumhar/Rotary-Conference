import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

const TOAST_EVENT = 'app:toast';

const VARIANT_STYLES = {
    info: {
        title: 'Heads up!',
        buttonLabel: 'Dismiss',
        container: 'bg-[#132356] border-l-[#2563eb] text-white',
        button: 'bg-[#1e3a8a] hover:bg-[#2549ad] text-blue-100',
        progress: 'bg-[#2563eb]',
    },
    success: {
        title: 'Success!',
        buttonLabel: 'Close',
        container: 'bg-[#083324] border-l-[#10b981] text-white',
        button: 'bg-[#0d523a] hover:bg-[#11694b] text-emerald-100',
        progress: 'bg-[#10b981]',
    },
    error: {
        title: 'Error!',
        buttonLabel: 'Close',
        container: 'bg-[#450a0a] border-l-[#ef4444] text-white',
        button: 'bg-[#7f1d1d] hover:bg-[#991b1b] text-red-100',
        progress: 'bg-[#ef4444]',
    },
    warning: {
        title: 'Warning!',
        buttonLabel: 'Dismiss',
        container: 'bg-[#452305] border-l-[#f59e0b] text-white',
        button: 'bg-[#78350f] hover:bg-[#92400e] text-amber-100',
        progress: 'bg-[#f59e0b]',
    },
};

function ToastIcon({ type }) {
    if (type === 'success') {
        return (
            <svg className="h-5 w-5 shrink-0 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l2.39 1.4 2.75-.14 1.25 2.45 2.45 1.25-.14 2.75L22 12l-1.3 2.29.14 2.75-2.45 1.25-1.25 2.45-2.75-.14L12 22l-2.29-1.3-2.75.14-1.25-2.45-2.45-1.25.14-2.75L2 12l1.3-2.29-.14-2.75 2.45-1.25 1.25-2.45 2.75.14L12 2zm-1.1 13.2l5.2-5.2-1.4-1.4-3.8 3.8-1.9-1.9-1.4 1.4 3.3 3.3z" />
            </svg>
        );
    }

    if (type === 'error') {
        return (
            <svg className="h-5 w-5 shrink-0 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8.25 2h7.5L22 8.25v7.5L15.75 22h-7.5L2 15.75v-7.5L8.25 2zm1.06 6.25L8.25 9.31 10.94 12l-2.69 2.69 1.06 1.06L12 13.06l2.69 2.69 1.06-1.06L13.06 12l2.69-2.69-1.06-1.06L12 10.94 9.31 8.25z" />
            </svg>
        );
    }

    if (type === 'warning') {
        return (
            <svg className="h-5 w-5 shrink-0 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1 5h2v7h-2V7zm0 9h2v2h-2v-2z" />
            </svg>
        );
    }

    return (
        <svg className="h-5 w-5 shrink-0 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L22 12 12 22 2 12 12 2zm-1 8v7h2v-7h-2zm0-3v2h2V7h-2z" />
        </svg>
    );
}

export const toast = {
    show(type, message, title = null, action = null) {
        if (typeof window === 'undefined' || !message) return;
        window.dispatchEvent(
            new CustomEvent(TOAST_EVENT, {
                detail: { type, message, title, action },
            }),
        );
    },
    info(message, title = null, action = null) {
        this.show('info', message, title, action);
    },
    success(message, title = null, action = null) {
        this.show('success', message, title, action);
    },
    error(message, title = null, action = null) {
        this.show('error', message, title, action);
    },
    warning(message, title = null, action = null) {
        this.show('warning', message, title, action);
    },
};

export default function Toaster({ initialFlash = {} }) {
    const [items, setItems] = useState([]);
    const nextId = useRef(1);
    const timers = useRef(new Map());

    const dismiss = useCallback((id) => {
        const timer = timers.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timers.current.delete(id);
        }
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, exiting: true } : item,
            ),
        );
        setTimeout(() => {
            setItems((prev) => prev.filter((item) => item.id !== id));
        }, 220);
    }, []);

    const addToast = useCallback(
        ({ type = 'info', message, title = null, action = null }) => {
            if (!message) return;
            const id = nextId.current++;
            setItems((prev) => [
                ...prev.slice(-3),
                { id, type, message, title, action, exiting: false },
            ]);

            const timer = setTimeout(() => {
                dismiss(id);
            }, 4500);
            timers.current.set(id, timer);
        },
        [dismiss],
    );

    const handleFlash = useCallback(
        (flash) => {
            if (!flash) return;
            if (flash.success) addToast({ type: 'success', message: flash.success });
            if (flash.error) addToast({ type: 'error', message: flash.error });
            if (flash.warning) addToast({ type: 'warning', message: flash.warning });
            if (flash.info) addToast({ type: 'info', message: flash.info });
            if (flash.status) {
                const msg =
                    flash.status === 'profile-updated'
                        ? 'Your profile changes have been saved successfully!'
                        : flash.status;
                addToast({ type: 'success', message: msg });
            }
        },
        [addToast],
    );

    useEffect(() => {
        handleFlash(initialFlash);
    }, [handleFlash, initialFlash]);

    useEffect(() => {
        const onCustomToast = (e) => addToast(e.detail || {});
        window.addEventListener(TOAST_EVENT, onCustomToast);

        const removeSuccessListener = router.on('success', (event) => {
            handleFlash(event.detail?.page?.props?.flash);
        });

        const removeErrorListener = router.on('error', (event) => {
            const errs = event.detail?.errors || {};
            const firstMessage = Object.values(errs)[0];
            if (firstMessage) {
                addToast({ type: 'error', message: firstMessage });
            }
        });

        return () => {
            window.removeEventListener(TOAST_EVENT, onCustomToast);
            removeSuccessListener();
            removeErrorListener();
            timers.current.forEach((timer) => clearTimeout(timer));
            timers.current.clear();
        };
    }, [addToast, handleFlash]);

    if (items.length === 0) return null;

    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed right-4 top-4 z-[9999] flex w-[calc(100%-2rem)] max-w-[440px] flex-col gap-3"
        >
            {items.map((item) => {
                const style = VARIANT_STYLES[item.type] || VARIANT_STYLES.info;

                return (
                    <div
                        key={item.id}
                        role="status"
                        className={`pointer-events-auto relative overflow-hidden rounded-lg border-l-4 px-4 py-3 shadow-[0_14px_35px_rgba(0,0,0,0.45)] ${
                            item.exiting
                                ? 'animate-toast-out'
                                : 'animate-toast-in'
                        } ${style.container}`}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <ToastIcon type={item.type} />
                                <div className="min-w-0">
                                    <p className="text-xs font-bold tracking-wide text-white">
                                        {item.title || style.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-white/85">
                                        {item.message}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    if (item.action?.onClick) {
                                        item.action.onClick();
                                    }
                                    dismiss(item.id);
                                }}
                                className={`shrink-0 rounded-md px-3 py-1.5 text-[11px] font-semibold transition ${style.button}`}
                            >
                                {item.action?.label || style.buttonLabel}
                            </button>
                        </div>

                        <div
                            className={`animate-toast-progress absolute bottom-0 left-0 h-[2px] w-full opacity-75 ${style.progress}`}
                        />
                    </div>
                );
            })}
        </div>
    );
}
