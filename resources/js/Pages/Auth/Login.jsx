import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });


    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Administration | ALSA AUTO" />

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

                {/* Login card */}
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
                                Connexion
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Connectez-vous à votre espace administrateur.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                                {status}
                            </div>
                        )}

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
                                    autoFocus
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    className="w-full bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-alsa-red focus:ring-1 focus:ring-alsa-red/30"
                                    placeholder="admin@example.com"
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
                                    Mot de passe
                                </label>

                                <input
                                    id="password"
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    autoComplete="current-password"
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    className="w-full bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-alsa-red focus:ring-1 focus:ring-alsa-red/30"
                                    placeholder="••••••••"
                                />

                                {errors.password && (
                                    <p className="mt-2 text-xs text-red-400">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Remember */}
                            <div className="mt-5 flex items-center justify-between">

                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        checked={data.remember}
                                        onChange={(e) =>
                                            setData(
                                                'remember',
                                                e.target.checked
                                            )
                                        }
                                        className="w-4 h-4 rounded border-gray-700 bg-[#1e222d] text-alsa-red focus:ring-alsa-red focus:ring-offset-0"
                                    />

                                    <span className="text-sm text-gray-500 group-hover:text-gray-300 transition-colors">
                                        Se souvenir de moi
                                    </span>
                                </label>

                                {canResetPassword !== false && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-sm text-gray-500 hover:text-alsa-red transition-colors"
                                    >
                                        Mot de passe oublié ?
                                    </Link>
                                )}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full mt-7 bg-alsa-red hover:bg-alsa-red-d disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-lg transition-all shadow-lg shadow-red-900/20"
                            >
                                {processing
                                    ? 'Connexion...'
                                    : 'Se connecter'}
                            </button>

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
