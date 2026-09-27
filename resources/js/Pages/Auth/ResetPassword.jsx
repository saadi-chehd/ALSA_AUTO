import { Head, Link, useForm } from '@inertiajs/react';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email || '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Réinitialiser le mot de passe | ALSA AUTO" />

            <div className="min-h-screen bg-[#080a0f] text-white flex items-center justify-center px-4 relative overflow-hidden">

                {/* Background glow */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-[-250px] left-[-200px] w-[600px] h-[600px] bg-alsa-red/10 rounded-full blur-[140px]" />
                    <div className="absolute bottom-[-250px] right-[-200px] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px]" />
                </div>

                {/* Subtle grid */}
                <div
                    className="absolute inset-0 opacity-[0.025] pointer-events-none"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
                        backgroundSize: '50px 50px',
                    }}
                />

                {/* Card container */}
                <div className="relative z-10 w-full max-w-md">

                    {/* Logo / Brand */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center mb-5">
                            <div className="relative">
                                <div className="absolute inset-0 bg-alsa-red/20 blur-xl rounded-full" />

                                <div className="relative w-16 h-16 rounded-2xl bg-[#13161f] border border-white/[0.08] flex items-center justify-center shadow-2xl">
                                    <span className="text-alsa-red font-black text-2xl tracking-tight">
                                        A
                                    </span>
                                </div>
                            </div>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight">
                            ALSA <span className="text-alsa-red">AUTO</span>
                        </h1>

                        <p className="text-gray-500 text-sm mt-2">
                            Administration du catalogue
                        </p>
                    </div>

                    {/* Card */}
                    <div className="bg-[#13161f]/95 backdrop-blur-xl border border-white/[0.07] rounded-2xl p-7 shadow-2xl">

                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-white">
                                Nouveau mot de passe
                            </h2>

                            <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                                Définissez un nouveau mot de passe sécurisé pour accéder à votre espace administrateur.
                            </p>
                        </div>

                        <form onSubmit={submit}>

                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium text-gray-300 mb-2"
                                >
                                    Adresse e-mail
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    autoComplete="username"
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    className="w-full bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-alsa-red focus:ring-1 focus:ring-alsa-red/30"
                                    placeholder="admin@example.com"
                                    required
                                />

                                {errors.email && (
                                    <p className="mt-2 text-xs text-red-400">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {/* Password */}
                            <div className="mt-5">
                                <label
                                    htmlFor="password"
                                    className="block text-sm font-medium text-gray-300 mb-2"
                                >
                                    Nouveau mot de passe
                                </label>

                                <input
                                    id="password"
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    autoComplete="new-password"
                                    autoFocus
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    className="w-full bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-alsa-red focus:ring-1 focus:ring-alsa-red/30"
                                    placeholder="••••••••"
                                    required
                                />

                                {errors.password && (
                                    <p className="mt-2 text-xs text-red-400">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="mt-5">
                                <label
                                    htmlFor="password_confirmation"
                                    className="block text-sm font-medium text-gray-300 mb-2"
                                >
                                    Confirmer le mot de passe
                                </label>

                                <input
                                    id="password_confirmation"
                                    type="password"
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    autoComplete="new-password"
                                    onChange={(e) =>
                                        setData(
                                            'password_confirmation',
                                            e.target.value
                                        )
                                    }
                                    className="w-full bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-alsa-red focus:ring-1 focus:ring-alsa-red/30"
                                    placeholder="••••••••"
                                    required
                                />

                                {errors.password_confirmation && (
                                    <p className="mt-2 text-xs text-red-400">
                                        {errors.password_confirmation}
                                    </p>
                                )}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full mt-7 bg-alsa-red hover:bg-alsa-red-d disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-lg transition-all shadow-lg shadow-red-900/20"
                            >
                                {processing
                                    ? 'Mise à jour en cours...'
                                    : 'Réinitialiser le mot de passe'}
                            </button>

                            {/* Back to Login */}
                            <div className="mt-6 text-center">
                                <Link
                                    href={route('login')}
                                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                                >
                                    <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                        />
                                    </svg>
                                    <span>Retour à la page de connexion</span>
                                </Link>
                            </div>

                        </form>
                    </div>

                    {/* Footer */}
                    <p className="text-center text-xs text-gray-600 mt-6">
                        ALSA AUTO — Administration
                    </p>

                </div>
            </div>
        </>
    );
}
