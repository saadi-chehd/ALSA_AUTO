import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { useRef } from 'react';

export default function UpdatePasswordForm({ className = '' }) {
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

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-white">
                    Modifier le Mot de Passe
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                    Assurez-vous que votre compte utilise un mot de passe long et aléatoire pour rester sécurisé.
                </p>
            </header>

            <form onSubmit={updatePassword} className="mt-6 space-y-6">
                <div>
                    <label htmlFor="current_password" className="block text-sm font-medium text-gray-300 mb-2">Mot de passe actuel</label>

                    <input
                        id="current_password"
                        ref={currentPasswordInput}
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        type="password"
                        className="w-full bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-alsa-red focus:ring-1 focus:ring-alsa-red/30"
                        autoComplete="current-password"
                    />

                    {errors.current_password && <p className="mt-2 text-xs text-red-400">{errors.current_password}</p>}
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">Nouveau mot de passe</label>

                    <input
                        id="password"
                        ref={passwordInput}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        type="password"
                        className="w-full bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-alsa-red focus:ring-1 focus:ring-alsa-red/30"
                        autoComplete="new-password"
                    />

                    {errors.password && <p className="mt-2 text-xs text-red-400">{errors.password}</p>}
                </div>

                <div>
                    <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-300 mb-2">Confirmer le mot de passe</label>

                    <input
                        id="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        type="password"
                        className="w-full bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-alsa-red focus:ring-1 focus:ring-alsa-red/30"
                        autoComplete="new-password"
                    />

                    {errors.password_confirmation && <p className="mt-2 text-xs text-red-400">{errors.password_confirmation}</p>}
                </div>

                <div className="flex items-center gap-4">
                    <button disabled={processing} className="bg-alsa-red hover:bg-alsa-red-d disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm px-6 py-2.5 rounded-lg transition-all shadow-lg shadow-red-900/20">
                        Sauvegarder
                    </button>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out duration-300"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out duration-300"
                        leaveTo="opacity-0"
                    >
                        <p className="text-sm text-emerald-400">
                            Enregistré.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
