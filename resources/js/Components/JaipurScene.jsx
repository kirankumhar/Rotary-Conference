import { useEffect, useState } from 'react';

export default function JaipurScene({ overlayClass = '' }) {
    const [viewBox, setViewBox] = useState('0 0 1600 900');

    useEffect(() => {
        const updateViewBox = () => {
            setViewBox(
                window.innerWidth < 760 ? '800 0 660 900' : '0 0 1600 900',
            );
        };

        updateViewBox();
        window.addEventListener('resize', updateViewBox);
        return () => window.removeEventListener('resize', updateViewBox);
    }, []);

    return (
        <div className="fixed inset-0 z-0" aria-hidden="true">
            <svg
                viewBox={viewBox}
                preserveAspectRatio="xMidYMax slice"
                xmlns="http://www.w3.org/2000/svg"
                className="block h-full w-full"
            >
                <defs>
                    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#1c1548" />
                        <stop offset=".42" stopColor="#5b2d86" />
                        <stop offset=".72" stopColor="#d4627f" />
                        <stop offset="1" stopColor="#ffb46e" />
                    </linearGradient>
                    <radialGradient id="glow" cx=".5" cy=".5" r=".5">
                        <stop
                            offset="0"
                            stopColor="#ffd9a0"
                            stopOpacity=".85"
                        />
                        <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="hm" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#f3a79b" />
                        <stop offset="1" stopColor="#b9577c" />
                    </linearGradient>
                    <pattern
                        id="win"
                        width="22"
                        height="30"
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            d="M5 27V13a6 6 0 0 1 12 0v14z"
                            fill="#6a2849"
                            opacity=".85"
                        />
                    </pattern>
                    <path id="ch" d="M-9 0q9-22 18 0z" />
                </defs>

                <rect width="1600" height="900" fill="url(#sky)" />
                <circle cx="720" cy="650" r="300" fill="url(#glow)" />

                <g fill="#fff">
                    <circle cx="120" cy="90" r="2" />
                    <circle cx="260" cy="160" r="1.5" />
                    <circle cx="410" cy="60" r="2" />
                    <circle cx="560" cy="130" r="1.5" />
                    <circle cx="700" cy="70" r="2" />
                    <circle cx="860" cy="150" r="1.5" />
                    <circle cx="990" cy="55" r="2" />
                    <circle cx="1130" cy="120" r="1.5" />
                    <circle cx="1290" cy="70" r="2" />
                    <circle cx="1430" cy="170" r="1.5" />
                    <circle cx="1540" cy="80" r="2" />
                    <circle cx="330" cy="250" r="1.5" />
                    <circle cx="1210" cy="250" r="1.5" />
                    <circle cx="800" cy="240" r="1.5" />
                </g>

                {/* Aravalli hills */}
                <path
                    d="M0 640L120 560 260 610 420 520 600 600 760 540 940 610 1120 530 1300 600 1460 540 1600 590V900H0Z"
                    fill="#6a3584"
                    opacity=".85"
                />
                <path
                    d="M0 760C150 700 250 560 420 560 560 560 640 680 760 720V900H0Z"
                    fill="#432369"
                />

                {/* Amber fort on the hill */}
                <g fill="#33195a" stroke="#33195a">
                    <rect
                        x="300"
                        y="532"
                        width="260"
                        height="34"
                        stroke="none"
                    />
                    <path
                        d="M300 526H560"
                        strokeWidth="10"
                        strokeDasharray="9 7"
                        fill="none"
                    />
                    <rect
                        x="300"
                        y="492"
                        width="26"
                        height="40"
                        stroke="none"
                    />
                    <rect
                        x="534"
                        y="492"
                        width="26"
                        height="40"
                        stroke="none"
                    />
                    <rect
                        x="395"
                        y="472"
                        width="110"
                        height="60"
                        stroke="none"
                    />
                    <path
                        d="M560 560C640 600 700 660 760 700"
                        strokeWidth="10"
                        strokeDasharray="9 7"
                        fill="none"
                    />
                </g>
                <g fill="#33195a">
                    <g transform="translate(413 472) scale(1.6)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(450 472) scale(1.9)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(487 472) scale(1.6)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(313 492) scale(1.4)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(547 492) scale(1.4)">
                        <use href="#ch" />
                    </g>
                </g>

                {/* Hawa Mahal */}
                <g stroke="#b9577c" strokeWidth="2">
                    <rect
                        x="960"
                        y="730"
                        width="340"
                        height="110"
                        fill="url(#hm)"
                    />
                    <rect
                        x="985"
                        y="650"
                        width="290"
                        height="80"
                        fill="url(#hm)"
                    />
                    <rect
                        x="1010"
                        y="580"
                        width="240"
                        height="70"
                        fill="url(#hm)"
                    />
                    <rect
                        x="1035"
                        y="520"
                        width="190"
                        height="60"
                        fill="url(#hm)"
                    />
                    <rect
                        x="1060"
                        y="470"
                        width="140"
                        height="50"
                        fill="url(#hm)"
                    />
                </g>
                <g fill="url(#win)">
                    <rect x="970" y="740" width="320" height="100" />
                    <rect x="995" y="660" width="270" height="70" />
                    <rect x="1020" y="590" width="220" height="60" />
                    <rect x="1045" y="530" width="170" height="50" />
                    <rect x="1070" y="478" width="120" height="42" />
                </g>
                <g fill="#e48a8f" stroke="#b9577c" strokeWidth="1.5">
                    <path d="M1105 470q25-48 50 0z" />
                    <g transform="translate(975 730) scale(1.3)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(1285 730) scale(1.3)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(1000 650) scale(1.3)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(1260 650) scale(1.3)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(1025 580) scale(1.3)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(1235 580) scale(1.3)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(1050 520) scale(1.3)">
                        <use href="#ch" />
                    </g>
                    <g transform="translate(1210 520) scale(1.3)">
                        <use href="#ch" />
                    </g>
                </g>

                {/* Ground and trees */}
                <rect y="840" width="1600" height="60" fill="#2a1650" />
                <g fill="#2a1650">
                    <circle cx="110" cy="770" r="62" />
                    <circle cx="170" cy="792" r="50" />
                    <rect x="128" y="800" width="14" height="50" />
                    <circle cx="1470" cy="780" r="60" />
                    <circle cx="1535" cy="800" r="48" />
                    <rect x="1490" y="808" width="14" height="45" />
                    <circle cx="700" cy="810" r="42" />
                    <rect x="694" y="815" width="12" height="30" />
                </g>
            </svg>
            <div
                className={`pointer-events-none absolute inset-0 ${overlayClass}`}
                style={{
                    background:
                        'linear-gradient(180deg, rgba(20,8,50,.28), rgba(20,8,50,.15) 50%, rgba(20,8,50,.35))',
                }}
            />
        </div>
    );
}

