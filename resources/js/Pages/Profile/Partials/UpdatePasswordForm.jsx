import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import { useHubTheme } from '@/Layouts/DelegateHubLayout';
import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { useRef } from 'react';

export default function UpdatePasswordForm({ className = '' }) {
    const { isLight } = useHubTheme();
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current.focus();
                }
            },
        });
    };

    const labelClass = isLight
        ? 'mb-1.5 block text-xs font-semibold text-slate-700'
        : 'mb-1.5 block text-xs font-semibold text-[#dee6ff]/90';
    const inputClass = isLight
        ? 'block h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#3b5bff] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#3b5bff]/15'
        : 'block h-11 w-full rounded-xl border border-white/15 bg-white/[0.08] px-3.5 text-sm text-white placeholder-white/45 transition focus:border-[#f2bd48] focus:bg-white/[0.14] focus:outline-none focus:ring-4 focus:ring-[#f2bd48]/15';

    return (
        <section className={className}>
            <header>
                <h2
                    className={`text-base font-bold ${
                        isLight ? 'text-slate-900' : 'text-white'
                    }`}
                >
                    Update Password
                </h2>

                <p
                    className={`mt-1 text-xs ${
                        isLight ? 'text-slate-500' : 'text-[#dee6ff]/75'
                    }`}
                >
                    Ensure your account is using a long, random password to stay
                    secure.
                </p>
            </header>

            <form onSubmit={updatePassword} className="mt-5 space-y-4">
                <div>
                    <label
                        htmlFor="current_password"
                        className={labelClass}
                    >
                        Current Password
                    </label>

                    <input
                        id="current_password"
                        ref={currentPasswordInput}
                        value={data.current_password}
                        onChange={(e) =>
                            setData('current_password', e.target.value)
                        }
                        type="password"
                        className={inputClass}
                        autoComplete="current-password"
                    />

                    <InputError
                        message={errors.current_password}
                        className="mt-1.5"
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className={labelClass}
                    >
                        New Password
                    </label>

                    <input
                        id="password"
                        ref={passwordInput}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        type="password"
                        className={inputClass}
                        autoComplete="new-password"
                    />

                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <div>
                    <label
                        htmlFor="password_confirmation"
                        className={labelClass}
                    >
                        Confirm Password
                    </label>

                    <input
                        id="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        type="password"
                        className={inputClass}
                        autoComplete="new-password"
                    />

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-1.5"
                    />
                </div>

                <div className="flex items-center gap-4 pt-1">
                    <PrimaryButton disabled={processing}>Save</PrimaryButton>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="text-xs font-semibold text-[#34d399]">
                            Saved.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
