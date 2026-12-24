import { Head, Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';

const RESULT_STYLES = {
    allowed: {
        box: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100',
        badge: 'bg-emerald-500 text-white',
        title: 'ENTRY ALLOWED',
    },
    duplicate: {
        box: 'border-amber-400/50 bg-amber-500/15 text-amber-100',
        badge: 'bg-amber-500 text-slate-950',
        title: 'ALREADY SCANNED',
    },
    revoked: {
        box: 'border-rose-400/50 bg-rose-500/15 text-rose-100',
        badge: 'bg-rose-500 text-white',
        title: 'PASS REVOKED / UNPAID',
    },
    invalid: {
        box: 'border-rose-400/50 bg-rose-500/15 text-rose-100',
        badge: 'bg-rose-600 text-white',
        title: 'INVALID QR CODE',
    },
};

function formatTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

export default function ScannerIndex({ checkpoints = [], recentLogs = [] }) {
    const { auth } = usePage().props;
    const [checkpoint, setCheckpoint] = useState(
        checkpoints[0]?.key || 'main_gate',
    );
    const [manualToken, setManualToken] = useState('');
    const [scanning, setScanning] = useState(false);
    const [scanResult, setScanResult] = useState(null);
    const [logs, setLogs] = useState(recentLogs);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState('');

    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const rafRef = useRef(null);
    const lastScannedRef = useRef({ token: '', time: 0 });

    const submitToken = useCallback(
        async (token) => {
            const clean = String(token || '').trim();
            if (!clean || scanning) return;

            setScanning(true);
            try {
                const res = await axios.post(route('scanner.scan'), {
                    pass_token: clean,
                    checkpoint,
                });
                setScanResult(res.data);
                setLogs((prev) => [
                    {
                        id: Date.now(),
                        pass_number: res.data.pass?.pass_number || null,
                        holder_name: res.data.pass?.holder_name || null,
                        checkpoint,
                        checkpoint_label:
                            res.data.checkpoint_label || checkpoint,
                        result: res.data.result,
                        scanner_name: auth?.user?.name || 'Scanner',
                        scanned_at:
                            res.data.scanned_at || new Date().toISOString(),
                    },
                    ...prev.slice(0, 19),
                ]);
            } catch (err) {
                const data = err.response?.data || {
                    result: 'invalid',
                    message: 'Scan failed. Please try again.',
                    pass: null,
                };
                setScanResult(data);
                setLogs((prev) => [
                    {
                        id: Date.now(),
                        pass_number: data.pass?.pass_number || null,
                        holder_name: data.pass?.holder_name || null,
                        checkpoint,
                        checkpoint_label: checkpoint,
                        result: data.result || 'invalid',
                        scanner_name: auth?.user?.name || 'Scanner',
                        scanned_at: new Date().toISOString(),
                    },
                    ...prev.slice(0, 19),
                ]);
            } finally {
                setScanning(false);
                setManualToken('');
            }
        },
        [checkpoint, scanning, auth?.user?.name],
    );

    const stopCamera = useCallback(() => {
        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setCameraActive(false);
    }, []);

    const startCamera = useCallback(async () => {
        setCameraError('');
        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraError('Camera is not supported on this device/browser.');
            return;
        }
        if (typeof window === 'undefined' || !('BarcodeDetector' in window)) {
            setCameraError(
                'Live QR detection is not supported in this browser. Use manual token input or Chrome on Android.',
            );
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' },
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setCameraActive(true);

            const detector = new window.BarcodeDetector({
                formats: ['qr_code'],
            });

            const tick = async () => {
                if (!videoRef.current || !streamRef.current) return;
                try {
                    const codes = await detector.detect(videoRef.current);
                    if (codes.length > 0) {
                        const raw = codes[0].rawValue || '';
                        const now = Date.now();
                        if (
                            raw &&
                            (raw !== lastScannedRef.current.token ||
                                now - lastScannedRef.current.time > 3000)
                        ) {
                            lastScannedRef.current = { token: raw, time: now };
                            await submitToken(raw);
                        }
                    }
                } catch {
                    // ignore frame decode errors
                }
                rafRef.current = requestAnimationFrame(tick);
            };
            rafRef.current = requestAnimationFrame(tick);
        } catch {
            setCameraError(
                'Camera permission denied. Please allow camera access or enter token manually.',
            );
        }
    }, [submitToken]);

    useEffect(() => () => stopCamera(), [stopCamera]);

    const handleManualSubmit = (e) => {
        e.preventDefault();
        submitToken(manualToken);
    };

    const resultStyle = scanResult
        ? RESULT_STYLES[scanResult.result] || RESULT_STYLES.invalid
        : null;

    return (
        <>
            <Head title="Pass QR Scanner · Volunteer" />

            <div className="min-h-screen bg-[#081230] text-white">
                <div className="mx-auto max-w-2xl space-y-4 p-4 sm:p-6">
                    {/* Top Bar */}
                    <header className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-xl">
                        <div>
                            <h1 className="text-base font-bold tracking-tight sm:text-lg">
                                Cloud 9 Pass Scanner
                            </h1>
                            <p className="text-xs text-white/65">
                                Volunteer: {auth?.user?.name}
                            </p>
                        </div>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500/30"
                        >
                            Logout
                        </Link>
                    </header>

                    {/* Checkpoint & Camera Controls */}
                    <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-xl sm:p-5">
                        <div>
                            <label
                                htmlFor="checkpoint"
                                className="mb-1.5 block text-xs font-semibold text-white/80"
                            >
                                Active Checkpoint
                            </label>
                            <select
                                id="checkpoint"
                                value={checkpoint}
                                onChange={(e) => setCheckpoint(e.target.value)}
                                className="h-11 w-full rounded-xl border border-white/15 bg-[#0f1f4a] px-3 text-sm text-white focus:border-[#f2bd48] focus:outline-none"
                            >
                                {checkpoints.map((cp) => (
                                    <option key={cp.key} value={cp.key}>
                                        {cp.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {!cameraActive ? (
                                <button
                                    type="button"
                                    onClick={startCamera}
                                    className="flex-1 rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] transition hover:brightness-105"
                                >
                                    Start Camera QR Scan
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={stopCamera}
                                    className="flex-1 rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-2.5 text-xs font-bold text-rose-100"
                                >
                                    Stop Camera
                                </button>
                            )}
                        </div>

                        {cameraError && (
                            <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                                {cameraError}
                            </p>
                        )}

                        <div
                            className={`overflow-hidden rounded-2xl border border-white/15 bg-black ${
                                cameraActive ? 'block' : 'hidden'
                            }`}
                        >
                            <video
                                ref={videoRef}
                                playsInline
                                muted
                                className="aspect-square w-full object-cover"
                            />
                        </div>

                        {/* Manual Fallback */}
                        <form
                            onSubmit={handleManualSubmit}
                            className="flex gap-2"
                        >
                            <input
                                type="text"
                                value={manualToken}
                                onChange={(e) => setManualToken(e.target.value)}
                                placeholder="Paste or type QR pass token..."
                                className="h-11 flex-1 rounded-xl border border-white/15 bg-white/[0.08] px-3 text-sm text-white placeholder-white/45 focus:border-[#f2bd48] focus:outline-none"
                            />
                            <button
                                type="submit"
                                disabled={scanning || !manualToken.trim()}
                                className="rounded-xl bg-indigo-500 px-4 text-xs font-bold text-white transition hover:bg-indigo-400 disabled:opacity-50"
                            >
                                {scanning ? '...' : 'Verify'}
                            </button>
                        </form>
                    </section>

                    {/* Scan Result Card */}
                    {scanResult && resultStyle && (
                        <section
                            role="status"
                            className={`rounded-2xl border-2 p-5 ${resultStyle.box}`}
                        >
                            <span
                                className={`inline-block rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wider ${resultStyle.badge}`}
                            >
                                {resultStyle.title}
                            </span>
                            <p className="mt-2 text-sm font-semibold">
                                {scanResult.message}
                            </p>

                            {scanResult.pass && (
                                <div className="mt-3 rounded-xl bg-black/25 p-3 text-xs">
                                    <p className="text-base font-bold text-white">
                                        {scanResult.pass.holder_name}
                                    </p>
                                    <p className="mt-0.5 text-white/80">
                                        {scanResult.pass.category_label ||
                                            scanResult.pass.pass_type}{' '}
                                        ·{' '}
                                        <span className="font-mono font-bold">
                                            {scanResult.pass.pass_number}
                                        </span>
                                    </p>
                                    {scanResult.pass.club_name && (
                                        <p className="text-white/70">
                                            {scanResult.pass.club_name}
                                        </p>
                                    )}
                                    {scanResult.pass.dietary_restriction && (
                                        <p className="mt-1 font-semibold text-emerald-300">
                                            Diet:{' '}
                                            {
                                                scanResult.pass
                                                    .dietary_restriction
                                            }
                                        </p>
                                    )}
                                </div>
                            )}

                            {scanResult.previous_scanned_at && (
                                <p className="mt-2 text-xs text-amber-200">
                                    First scanned:{' '}
                                    <strong>
                                        {formatTime(
                                            scanResult.previous_scanned_at,
                                        )}
                                    </strong>
                                </p>
                            )}
                        </section>
                    )}

                    {/* Recent Scan Logs */}
                    <section className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-xl sm:p-5">
                        <h2 className="mb-3 text-sm font-bold">
                            Recent Scans ({logs.length})
                        </h2>
                        {logs.length === 0 ? (
                            <p className="text-xs text-white/55">
                                No scans recorded yet.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {logs.map((log) => (
                                    <div
                                        key={log.id}
                                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-bold">
                                                {log.holder_name ||
                                                    'Unknown QR'}
                                            </p>
                                            <p className="truncate text-[11px] text-white/60">
                                                {log.pass_number || '—'} ·{' '}
                                                {log.checkpoint_label}
                                            </p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <span
                                                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                    log.result === 'allowed'
                                                        ? 'bg-emerald-500/25 text-emerald-300'
                                                        : log.result ===
                                                            'duplicate'
                                                          ? 'bg-amber-500/25 text-amber-300'
                                                          : 'bg-rose-500/25 text-rose-300'
                                                }`}
                                            >
                                                {log.result}
                                            </span>
                                            <p className="mt-0.5 text-[10px] text-white/50">
                                                {formatTime(log.scanned_at)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
