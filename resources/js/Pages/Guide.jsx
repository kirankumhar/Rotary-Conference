import TechnologyPartner from '@/Components/TechnologyPartner';
import { Head, Link, usePage } from '@inertiajs/react';

const STEPS = [
    {
        id: 'step-1',
        number: 1,
        icon: '📝',
        title: 'Personal information',
        summary:
            'Tell us who is attending. These details are used on your badge, confirmation and hotel list.',
        points: [
            'Choose Yes, I am a Rotarian or No, I am a Non-Rotarian Guest.',
            'Rotarians fill in their Rotary Club and Designation 2027-28.',
            'Enter your full name, call name (name on badge) and a 10-digit WhatsApp number.',
            'Pick your meal preference and tell us if this is your first district conference.',
            'Add an emergency contact. It must be someone other than you, with a different phone number.',
        ],
        note: 'Your email ID is taken from your account and cannot be changed here. Use an email you can access — it is used for verification and updates.',
        image: 'images/guide/step-1-personal-details.png',
        alt: 'Step 1 personal information form with Rotarian details filled in',
    },
    {
        id: 'step-2',
        number: 2,
        icon: '👨‍👩‍👧',
        title: 'Accompanying spouse & children',
        summary:
            'Travelling with family? Add your spouse, children and any Rotaract or Non-Rotarian guests here.',
        points: [
            'Tick Spouse accompanying only if your spouse is attending with you.',
            'Select whether your spouse is a Rotarian, then add their name and WhatsApp number.',
            'Use + Add Child for up to 2 children. Date of birth is required.',
            'Child age is calculated as on 31 December 2027: up to 5 is free, 5–12 pays the child fee, above 12 must register as a Rotarian.',
            'You can also add Rotaract members and Non-Rotarian guests using the buttons at the bottom.',
        ],
        note: 'Attending solo? Leave the spouse checkbox unchecked and skip this step — nothing here is mandatory unless you add a guest.',
        image: 'images/guide/step-2-accompanying.png',
        alt: 'Step 2 accompanying spouse and children form',
    },
    {
        id: 'step-3',
        number: 3,
        icon: '💳',
        title: 'Pricing summary',
        summary:
            'Your registration phase and category are calculated automatically from the details you entered.',
        points: [
            'Check the highlighted pricing phase. The active phase is applied to your registration.',
            'Confirm your registration category — Rotarian, Rotarian + Spouse, Rotaractor or Non-Rotarian Guest.',
            'Children are priced automatically based on their date of birth.',
            'Review the Total Registration Charges breakdown before continuing.',
            'Click Confirm & choose hotel → to move to the hotel step.',
        ],
        note: 'Prices shown are Early Bird prices. The final amount is always displayed in the summary before you submit.',
        image: 'images/guide/step-3-pricing.png',
        alt: 'Step 3 pricing summary with Early Bird phase selected',
    },
    {
        id: 'step-4',
        number: 4,
        icon: '🏨',
        title: 'Select hotel',
        summary:
            'Choose a hotel for the 2-night stay (7–9 January 2028) or continue without a hotel booking.',
        points: [
            'Click a hotel card to select it. Click it again to deselect and arrange your own stay.',
            'Choose the number of rooms (1 to 5). Each room is priced for 2 nights and up to 2 adults with breakfast.',
            'Check the stay period and the total payable at the bottom.',
            'Click Submit registration ✓ when everything looks correct.',
        ],
        note: 'Hotel rooms are limited and allocated first come, first served. An extra bed for anyone above 5 years is charged separately by the hotel.',
        image: 'images/guide/step-4-hotel.png',
        alt: 'Step 4 hotel selection with four hotel cards',
    },
];

const CHECKLIST = [
    {
        icon: '✉️',
        title: 'Access to your email',
        text: 'You will verify your email with a 6-digit OTP while creating the account.',
    },
    {
        icon: '🪪',
        title: 'Personal & Rotary details',
        text: 'Full name, call name, Rotary Club, designation, WhatsApp number and emergency contact.',
    },
    {
        icon: '👨‍👩‍👧',
        title: 'Family details (if applicable)',
        text: 'Spouse membership details and children’s dates of birth.',
    },
    {
        icon: '🏨',
        title: 'Hotel preference',
        text: 'Decide whether you want a conference hotel room and how many rooms you need.',
    },
];

const FAQS = [
    {
        q: 'Can I go back and change my details?',
        a: 'Yes. Use the step buttons at the top or the Back button at the bottom of each step. Your progress is saved whenever you click Save & continue.',
    },
    {
        q: 'I am not a Rotarian. Which option do I choose?',
        a: 'Select No, I am a Non-Rotarian Guest on Step 1. The Rotary Club and Designation fields are skipped, and the Non-Rotarian Guest category is applied automatically.',
    },
    {
        q: 'How are children charged?',
        a: 'Age is calculated as on 31 December 2027. Children up to 5 are free, children aged 5 to 12 pay the child fee, and anyone above 12 must register as a Rotarian.',
    },
    {
        q: 'How many hotel rooms can I book?',
        a: 'Up to 5 rooms per registration, subject to availability. Each room covers 2 nights for up to 2 adults with breakfast. Extra beds are charged by the hotel.',
    },
    {
        q: 'How do I pay the registration fee?',
        a: 'Your total is shown before you submit. Payment is completed separately after submission — the registration desk will share the available payment options and instructions.',
    },
    {
        q: 'I need help with my registration.',
        a: 'Email support@rotaryconference.com with your registered email ID and a short description of the issue. The helpdesk usually replies within a few hours.',
    },
];

function Header({ auth }) {
    return (
        <header className="relative z-10 mx-auto flex w-full max-w-[1060px] flex-wrap items-center justify-between gap-3 pb-5">
            <Link href={route('home')} className="flex items-center gap-3">
                <div className="flex h-14 items-center justify-center rounded-2xl border border-white/90 bg-white px-3 py-1.5 shadow-[0_10px_28px_rgba(124,58,237,0.12)]">
                    <img
                        src="images/Cloud%209%20Logo.png"
                        alt="Cloud 9 Logo"
                        className="h-11 w-auto object-contain"
                    />
                </div>
                <div>
                    <p className="text-sm font-bold tracking-tight text-[#251e45]">
                        Rotary Conference
                    </p>
                    <p className="text-[11px] font-medium text-[#6c648f]">
                        Registration guide
                    </p>
                </div>
            </Link>

            <div className="flex items-center gap-2.5">
                <Link
                    href={route('register')}
                    className="inline-flex items-center gap-2 rounded-full border border-white/95 bg-white/85 px-4 py-2 text-xs font-medium text-[#6c648f] shadow-[0_8px_24px_rgba(124,58,237,0.1)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_28px_rgba(124,58,237,0.18)]"
                >
                    Registration home
                </Link>
                <Link
                    href={auth?.user ? route('dashboard') : route('login')}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#c026d3] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.28)] transition hover:-translate-y-0.5"
                >
                    {auth?.user ? 'Go to dashboard' : 'Log in'}
                    <span>→</span>
                </Link>
            </div>
        </header>
    );
}

function StepSection({ step, index }) {
    const imageFirst = index % 2 === 1;

    return (
        <section
            id={step.id}
            className="scroll-mt-6 overflow-hidden rounded-[24px] border border-white/95 bg-white/85 p-4 shadow-[0_18px_44px_rgba(124,58,237,0.1)] backdrop-blur-xl sm:p-6"
        >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                <div
                    className={`lg:col-span-6 ${imageFirst ? 'lg:order-2' : ''} ${
                        imageFirst ? 'lg:pl-2' : 'lg:pr-2'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#4c46e5] to-[#7c3aed] text-lg text-white shadow-[0_8px_20px_rgba(76,70,229,0.3)]">
                            {step.icon}
                        </span>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#e8a817]">
                                Step {step.number} of 4
                            </p>
                            <h2 className="text-lg font-bold tracking-tight text-[#1c1548] sm:text-xl">
                                {step.title}
                            </h2>
                        </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#5f5b7d]">
                        {step.summary}
                    </p>

                    <ul className="mt-4 space-y-2.5">
                        {step.points.map((point) => (
                            <li key={point} className="flex items-start gap-2.5 text-sm text-[#3f3a5f]">
                                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#4c46e5]/10 text-[10px] font-bold text-[#4c46e5]">
                                    ✓
                                </span>
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-4 rounded-2xl border border-[#e8a817]/35 bg-[#e8a817]/10 p-3.5 text-xs leading-relaxed text-[#5b4a23]">
                        <b>Good to know:</b> {step.note}
                    </div>
                </div>

                <div className={`lg:col-span-6 ${imageFirst ? 'lg:order-1' : ''}`}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8f88a8]">
                            Screen preview
                        </span>
                        <a
                            href={step.image}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] font-semibold text-[#4c46e5] hover:underline"
                        >
                            Open full screenshot ↗
                        </a>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-[#786ec8]/20 bg-white shadow-[0_12px_30px_rgba(80,60,160,0.12)]">
                        <div className="flex items-center gap-1.5 border-b border-[#786ec8]/15 bg-[#faf8fe] px-3.5 py-2.5">
                            <span className="h-2 w-2 rounded-full bg-[#fda4af]" />
                            <span className="h-2 w-2 rounded-full bg-[#fcd34d]" />
                            <span className="h-2 w-2 rounded-full bg-[#86efac]" />
                            <span className="ml-2 truncate text-[10px] font-medium text-[#8f88a8]">
                                Cloud 9 Registration · {step.title}
                            </span>
                        </div>
                        <div className="max-h-none overflow-visible lg:max-h-[540px] lg:overflow-y-auto">
                            <img
                                src={step.image}
                                alt={step.alt}
                                loading="lazy"
                                className="w-full"
                            />
                        </div>
                    </div>
                    <p className="mt-2 text-center text-[10px] text-[#8f88a8] lg:hidden">
                        Tap the image to view it full size.
                    </p>
                </div>
            </div>
        </section>
    );
}

export default function Guide() {
    const { auth } = usePage().props;

    return (
        <div className="relative flex min-h-screen flex-col overflow-hidden bg-gradient-to-br from-[#e2e8ff] via-[#f4e8ff] to-[#fde4ee] px-4 py-6 text-[#251e45] sm:px-6 lg:px-8">
            <Head title="Registration Guide · Cloud 9 · Rotary Conference" />

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#c4b5fd]/50 blur-[100px]" />
                <div className="absolute -bottom-24 -right-24 h-[440px] w-[440px] rounded-full bg-[#fbcfe8]/60 blur-[100px]" />
                <div className="absolute right-[18%] top-[15%] h-[360px] w-[360px] rounded-full bg-[#fed7aa]/40 blur-[100px]" />
            </div>

            <Header auth={auth} />

            <main className="relative z-10 mx-auto w-full max-w-[1060px] space-y-6 pb-8">
                {/* Hero */}
                <section className="overflow-hidden rounded-[28px] border border-white/95 bg-white/85 p-3 shadow-[0_24px_64px_rgba(124,58,237,0.14)] backdrop-blur-xl">
                    <div className="grid gap-3 lg:grid-cols-12">
                        <div className="rounded-[22px] bg-gradient-to-br from-[#2d1b69] via-[#6d28d9] to-[#c026d3] p-6 text-white shadow-[0_14px_34px_rgba(109,40,217,0.24)] sm:p-8 lg:col-span-7">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#ffd86b]">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-[#9af0d0]" />
                                DELEGATE GUIDE
                            </div>
                            <h1 className="mt-5 text-2xl font-bold leading-tight tracking-tight sm:text-[34px]">
                                Registration, step by step
                            </h1>
                            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
                                Everything you need to complete your Cloud 9 delegate
                                registration — from creating your account to choosing a
                                hotel and submitting your final details.
                            </p>
                            <div className="mt-6 flex flex-wrap gap-2.5">
                                <Link
                                    href={route('register')}
                                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#4c1d95] shadow-lg transition hover:-translate-y-0.5"
                                >
                                    Start registration →
                                </Link>
                                <Link
                                    href={auth?.user ? route('dashboard') : route('login')}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20"
                                >
                                    {auth?.user ? 'Open my dashboard' : 'Already registered? Log in'}
                                </Link>
                            </div>
                        </div>

                        <div className="grid content-start gap-2.5 rounded-[22px] border border-white/90 bg-white/70 p-4 sm:grid-cols-2 lg:col-span-5">
                            {[
                                { value: '4', label: 'registration steps' },
                                { value: '~10 min', label: 'to complete' },
                                { value: 'OTP', label: 'email verification' },
                                { value: '2 nights', label: '7–9 January 2028' },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-[#786ec8]/15 bg-white/80 px-3.5 py-3"
                                >
                                    <p className="text-lg font-extrabold text-[#4c1de5]">
                                        {item.value}
                                    </p>
                                    <p className="text-[11px] font-medium text-[#6c648f]">
                                        {item.label}
                                    </p>
                                </div>
                            ))}
                            <div className="rounded-2xl border border-[#34d399]/30 bg-[#34d399]/10 px-3.5 py-3 sm:col-span-2">
                                <p className="text-[11px] font-semibold text-[#047857]">
                                    Tip: keep your email inbox open — you will need the
                                    6-digit OTP to create your account.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contents */}
                <nav
                    aria-label="Guide contents"
                    className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/90 bg-white/70 px-3.5 py-3 backdrop-blur-xl"
                >
                    <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8f88a8]">
                        On this page
                    </span>
                    <a
                        href="#create-account"
                        className="rounded-full border border-[#786ec8]/20 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-[#4a4468] transition hover:border-[#4c46e5]/40 hover:text-[#4c46e5]"
                    >
                        Create account
                    </a>
                    {STEPS.map((step) => (
                        <a
                            key={step.id}
                            href={`#${step.id}`}
                            className="rounded-full border border-[#786ec8]/20 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-[#4a4468] transition hover:border-[#4c46e5]/40 hover:text-[#4c46e5]"
                        >
                            {step.number}. {step.title}
                        </a>
                    ))}
                    <a
                        href="#after"
                        className="rounded-full border border-[#786ec8]/20 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-[#4a4468] transition hover:border-[#4c46e5]/40 hover:text-[#4c46e5]"
                    >
                        After you submit
                    </a>
                </nav>

                {/* Before you begin */}
                <section className="rounded-[24px] border border-white/95 bg-white/85 p-5 shadow-[0_18px_44px_rgba(124,58,237,0.1)] backdrop-blur-xl sm:p-6">
                    <div className="flex items-start gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e8a817]/15 text-xl">
                            🎒
                        </span>
                        <div>
                            <h2 className="text-lg font-bold tracking-tight text-[#1c1548]">
                                Before you begin
                            </h2>
                            <p className="mt-0.5 text-sm text-[#6b6f93]">
                                Keep these details handy to finish in one go.
                            </p>
                        </div>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {CHECKLIST.map((item) => (
                            <div
                                key={item.title}
                                className="flex items-start gap-3 rounded-2xl border border-[#786ec8]/15 bg-white/70 p-3.5"
                            >
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#4c46e5]/10 text-base">
                                    {item.icon}
                                </span>
                                <div>
                                    <p className="text-[13px] font-bold text-[#1c1548]">
                                        {item.title}
                                    </p>
                                    <p className="mt-0.5 text-xs leading-relaxed text-[#6b6f93]">
                                        {item.text}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Step 0: account */}
                <section
                    id="create-account"
                    className="scroll-mt-6 overflow-hidden rounded-[24px] border border-white/95 bg-white/85 p-4 shadow-[0_18px_44px_rgba(124,58,237,0.1)] backdrop-blur-xl sm:p-6"
                >
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                        <div className="lg:col-span-6 lg:pr-2">
                            <div className="flex items-center gap-3">
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#2d1b69] to-[#6d28d9] text-lg text-white shadow-[0_8px_20px_rgba(45,27,105,0.3)]">
                                    🚀
                                </span>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#e8a817]">
                                        Before step 1
                                    </p>
                                    <h2 className="text-lg font-bold tracking-tight text-[#1c1548] sm:text-xl">
                                        Create your account
                                    </h2>
                                </div>
                            </div>

                            <p className="mt-4 text-sm leading-relaxed text-[#5f5b7d]">
                                Registration starts on the conference home page. New
                                delegates create an account with email OTP verification;
                                returning delegates log in with their password or an OTP.
                            </p>

                            <ol className="mt-4 space-y-3">
                                {[
                                    'Choose Delegate (or Club if you are registering a club).',
                                    'Select your country and enter your full name.',
                                    'Enter your email ID and click Verify, then type the 6-digit code sent to your inbox.',
                                    'Set a password (minimum 8 characters) and confirm it.',
                                    'Solve the security captcha and click Preview & Continue.',
                                    'Review your details on the preview screen, then click Final Submit & Register to open the registration wizard.',
                                ].map((text, i) => (
                                    <li key={text} className="flex items-start gap-3 text-sm text-[#3f3a5f]">
                                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#4c46e5] text-[11px] font-bold text-white">
                                            {i + 1}
                                        </span>
                                        <span>{text}</span>
                                    </li>
                                ))}
                            </ol>

                            <div className="mt-4 rounded-2xl border border-[#4c46e5]/20 bg-[#4c46e5]/[0.06] p-3.5 text-xs leading-relaxed text-[#3f3a5f]">
                                <b>Already have an account?</b> Use the Log in button at
                                the top of the page. You can sign in with your password or
                                request a one-time code by email.
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="mb-2 flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8f88a8]">
                                    Screen preview
                                </span>
                                <a
                                    href="images/guide/create-account.png"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[11px] font-semibold text-[#4c46e5] hover:underline"
                                >
                                    Open full screenshot ↗
                                </a>
                            </div>
                            <div className="overflow-hidden rounded-2xl border border-[#786ec8]/20 bg-white shadow-[0_12px_30px_rgba(80,60,160,0.12)]">
                                <div className="flex items-center gap-1.5 border-b border-[#786ec8]/15 bg-[#faf8fe] px-3.5 py-2.5">
                                    <span className="h-2 w-2 rounded-full bg-[#fda4af]" />
                                    <span className="h-2 w-2 rounded-full bg-[#fcd34d]" />
                                    <span className="h-2 w-2 rounded-full bg-[#86efac]" />
                                    <span className="ml-2 truncate text-[10px] font-medium text-[#8f88a8]">
                                        Conference Registration · Create account
                                    </span>
                                </div>
                                <img
                                    src="images/guide/create-account.png"
                                    alt="Account creation form with delegate, country, name, email OTP, password and captcha fields"
                                    loading="lazy"
                                    className="w-full"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* The four wizard steps */}
                {STEPS.map((step, index) => (
                    <StepSection key={step.id} step={step} index={index} />
                ))}

                {/* After submission */}
                <section
                    id="after"
                    className="scroll-mt-6 rounded-[24px] border border-white/95 bg-white/85 p-5 shadow-[0_18px_44px_rgba(124,58,237,0.1)] backdrop-blur-xl sm:p-6"
                >
                    <div className="flex items-start gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#34d399]/15 text-xl">
                            ✅
                        </span>
                        <div>
                            <h2 className="text-lg font-bold tracking-tight text-[#1c1548]">
                                After you submit
                            </h2>
                            <p className="mt-0.5 text-sm text-[#6b6f93]">
                                You can always return to your dashboard to check your
                                registration.
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {[
                            {
                                icon: '🧾',
                                title: 'Your summary',
                                text: 'Your registration details, guests and total amount are saved to your account.',
                            },
                            {
                                icon: '💳',
                                title: 'Payment',
                                text: 'Payment is completed separately after submission. The registration desk shares the available options.',
                            },
                            {
                                icon: '📩',
                                title: 'Confirmation',
                                text: 'Keep your registered email handy for updates, payment instructions and confirmation.',
                            },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-[#786ec8]/15 bg-white/70 p-4"
                            >
                                <span className="text-xl">{item.icon}</span>
                                <p className="mt-2 text-[13px] font-bold text-[#1c1548]">
                                    {item.title}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-[#6b6f93]">
                                    {item.text}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 rounded-2xl border border-[#4c46e5]/20 bg-[#4c46e5]/[0.06] p-4 text-sm text-[#3f3a5f]">
                        <b className="text-[#1c1548]">Need to make a change?</b> Open your
                        dashboard and go to Registration. Completed steps stay available so
                        you can review or update your details.
                    </div>
                </section>

                {/* FAQ */}
                <section className="rounded-[24px] border border-white/95 bg-white/85 p-5 shadow-[0_18px_44px_rgba(124,58,237,0.1)] backdrop-blur-xl sm:p-6">
                    <div className="flex items-start gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#c026d3]/10 text-xl">
                            ❓
                        </span>
                        <div>
                            <h2 className="text-lg font-bold tracking-tight text-[#1c1548]">
                                Frequently asked questions
                            </h2>
                            <p className="mt-0.5 text-sm text-[#6b6f93]">
                                Quick answers to the most common registration questions.
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 divide-y divide-[#786ec8]/15">
                        {FAQS.map((faq) => (
                            <details key={faq.q} className="group py-3.5">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[#1c1548] [&::-webkit-details-marker]:hidden">
                                    {faq.q}
                                    <span className="text-[#8f88a8] transition group-open:rotate-45">
                                        +
                                    </span>
                                </summary>
                                <p className="mt-2 pr-6 text-xs leading-relaxed text-[#5f5b7d]">
                                    {faq.a}
                                </p>
                            </details>
                        ))}
                    </div>
                </section>

                {/* Support */}
                <section className="rounded-[24px] border border-white/95 bg-gradient-to-br from-[#2d1b69] via-[#4c1d95] to-[#6d28d9] p-6 text-white shadow-[0_18px_44px_rgba(76,29,149,0.24)] sm:p-7">
                    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-lg font-bold tracking-tight">
                                Still need help?
                            </h2>
                            <p className="mt-1 max-w-xl text-sm text-white/75">
                                The delegate helpdesk can check your registration, OTP or
                                payment status. Write to us with your registered email ID.
                            </p>
                        </div>
                        <a
                            href="mailto:support@rotaryconference.com"
                            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#4c1d95] shadow-lg transition hover:-translate-y-0.5"
                        >
                            support@rotaryconference.com
                        </a>
                    </div>
                </section>
            </main>

            <footer className="relative z-10 mx-auto flex w-full max-w-[1060px] flex-col items-center justify-between gap-2.5 pt-2 text-center text-[11px] text-[#6c648f] sm:flex-row">
                <span>Rotary Conference Delegate Portal · Registration guide</span>
                <TechnologyPartner variant="light" />
            </footer>
        </div>
    );
}
