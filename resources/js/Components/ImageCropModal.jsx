import { useEffect, useRef, useState } from 'react';

const VIEW_SIZE = 260;
const OUT_SIZE = 400;
const MAX_BYTES = 200 * 1024;

function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
}

export default function ImageCropModal({
    isOpen,
    imageSrc,
    fileName = 'profile-photo.jpg',
    isLight = true,
    onClose,
    onCropComplete,
}) {
    const imgRef = useRef(null);
    const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

    const [natural, setNatural] = useState({ width: 0, height: 0 });
    const [zoom, setZoom] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setZoom(1);
            setOffset({ x: 0, y: 0 });
            setNatural({ width: 0, height: 0 });
        }
    }, [isOpen, imageSrc]);

    if (!isOpen || !imageSrc) return null;

    const baseScale =
        natural.width > 0 && natural.height > 0
            ? Math.max(VIEW_SIZE / natural.width, VIEW_SIZE / natural.height)
            : 1;
    const totalScale = baseScale * zoom;
    const dispW = natural.width * totalScale;
    const dispH = natural.height * totalScale;
    const maxOffsetX = Math.max(0, (dispW - VIEW_SIZE) / 2);
    const maxOffsetY = Math.max(0, (dispH - VIEW_SIZE) / 2);

    const clampedX = clamp(offset.x, -maxOffsetX, maxOffsetX);
    const clampedY = clamp(offset.y, -maxOffsetY, maxOffsetY);

    const imgLeft = (VIEW_SIZE - dispW) / 2 + clampedX;
    const imgTop = (VIEW_SIZE - dispH) / 2 + clampedY;

    const handlePointerDown = (e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            origX: clampedX,
            origY: clampedY,
        };
    };

    const handlePointerMove = (e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        setOffset({
            x: clamp(dragRef.current.origX + dx, -maxOffsetX, maxOffsetX),
            y: clamp(dragRef.current.origY + dy, -maxOffsetY, maxOffsetY),
        });
    };

    const handlePointerUp = () => {
        dragRef.current.active = false;
    };

    const handleZoomChange = (nextZoom) => {
        const z = clamp(Number(nextZoom), 1, 3);
        const nextScale = baseScale * z;
        const nextMaxX = Math.max(0, (natural.width * nextScale - VIEW_SIZE) / 2);
        const nextMaxY = Math.max(0, (natural.height * nextScale - VIEW_SIZE) / 2);
        setZoom(z);
        setOffset({
            x: clamp(clampedX, -nextMaxX, nextMaxX),
            y: clamp(clampedY, -nextMaxY, nextMaxY),
        });
    };

    const exportBlob = (canvas, quality) =>
        new Promise((resolve) => {
            canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality);
        });

    const handleApply = async () => {
        if (!imgRef.current || natural.width === 0) return;
        setSaving(true);
        try {
            const canvas = document.createElement('canvas');
            canvas.width = OUT_SIZE;
            canvas.height = OUT_SIZE;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, OUT_SIZE, OUT_SIZE);

            const ratio = OUT_SIZE / VIEW_SIZE;
            ctx.drawImage(
                imgRef.current,
                imgLeft * ratio,
                imgTop * ratio,
                dispW * ratio,
                dispH * ratio,
            );

            let blob = null;
            for (const q of [0.9, 0.82, 0.74, 0.65, 0.55]) {
                blob = await exportBlob(canvas, q);
                if (blob && blob.size <= MAX_BYTES) break;
            }

            if (blob) {
                const baseName = fileName.replace(/\.[^.]+$/, '') || 'profile-photo';
                const croppedFile = new File([blob], `${baseName}.jpg`, {
                    type: 'image/jpeg',
                });
                onCropComplete(croppedFile);
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-modal-title"
        >
            <div
                className={`w-full max-w-sm rounded-[24px] border p-5 shadow-2xl ${
                    isLight
                        ? 'border-slate-200 bg-white text-slate-900'
                        : 'border-white/15 bg-[#0e1d47] text-white'
                }`}
            >
                <div className="flex items-center justify-between gap-2">
                    <div>
                        <h3 id="crop-modal-title" className="text-base font-bold">
                            Crop Profile Photo
                        </h3>
                        <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-[#dee6ff]/70'}`}>
                            Drag to reposition and use slider to zoom
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close crop modal"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-bold ${
                            isLight
                                ? 'border-slate-200 text-slate-600 hover:bg-slate-100'
                                : 'border-white/15 text-white/80 hover:bg-white/10'
                        }`}
                    >
                        ✕
                    </button>
                </div>

                {/* Crop Viewport */}
                <div className="mt-4 flex justify-center">
                    <div
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        style={{ width: VIEW_SIZE, height: VIEW_SIZE }}
                        className="relative cursor-grab touch-none select-none overflow-hidden rounded-2xl bg-slate-900 ring-2 ring-[#f2bd48]/60 active:cursor-grabbing"
                    >
                        <img
                            ref={imgRef}
                            src={imageSrc}
                            alt="Crop preview"
                            draggable={false}
                            onLoad={(e) => {
                                setNatural({
                                    width: e.currentTarget.naturalWidth,
                                    height: e.currentTarget.naturalHeight,
                                });
                            }}
                            style={{
                                position: 'absolute',
                                left: imgLeft,
                                top: imgTop,
                                width: dispW || 'auto',
                                height: dispH || 'auto',
                                maxWidth: 'none',
                            }}
                        />
                        {/* Subtle circular badge guide */}
                        <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/30" />
                    </div>
                </div>

                {/* Zoom Controls */}
                <div className="mt-4 flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => handleZoomChange(zoom - 0.2)}
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${
                            isLight
                                ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                        }`}
                    >
                        −
                    </button>
                    <input
                        type="range"
                        min="1"
                        max="3"
                        step="0.05"
                        value={zoom}
                        onChange={(e) => handleZoomChange(e.target.value)}
                        aria-label="Zoom"
                        className="h-1.5 flex-1 cursor-pointer accent-[#5b2d86] dark:accent-[#f2bd48]"
                    />
                    <button
                        type="button"
                        onClick={() => handleZoomChange(zoom + 0.2)}
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${
                            isLight
                                ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                        }`}
                    >
                        +
                    </button>
                </div>

                {/* Actions */}
                <div className="mt-5 flex items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={() => {
                            setZoom(1);
                            setOffset({ x: 0, y: 0 });
                        }}
                        className={`mr-auto rounded-xl px-3 py-2 text-xs font-semibold ${
                            isLight
                                ? 'text-slate-600 hover:bg-slate-100'
                                : 'text-[#dee6ff]/75 hover:bg-white/10'
                        }`}
                    >
                        Reset
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                            isLight
                                ? 'border-slate-200 text-slate-700 hover:bg-slate-50'
                                : 'border-white/15 text-white/80 hover:bg-white/10'
                        }`}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={saving || natural.width === 0}
                        onClick={handleApply}
                        className="rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2 text-xs font-bold text-[#081230] shadow-md transition hover:brightness-105 disabled:opacity-50"
                    >
                        {saving ? 'Cropping...' : 'Crop & Apply'}
                    </button>
                </div>
            </div>
        </div>
    );
}
