import { Head, Link } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <div className="min-h-screen bg-[#080a0f] text-white flex flex-col relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute inset-0 pointer-events-none fixed">
                <div className="absolute top-[-250px] left-[-200px] w-[600px] h-[600px] bg-alsa-red/10 rounded-full blur-[140px]" />
                <div className="absolute bottom-[-250px] right-[-200px] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px]" />
            </div>

            {/* Subtle grid */}
            <div
                className="absolute inset-0 opacity-[0.025] pointer-events-none fixed"
                style={{
                    backgroundImage:
                        'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
                    backgroundSize: '50px 50px',
                }}
            />

            <Head title="Profile - Administration" />

            {/* Header */}
            <header className="relative z-10 border-b border-white/[0.06] bg-[#13161f]/80 backdrop-blur-xl">
                <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    <h2 className="text-xl font-bold leading-tight text-white tracking-tight">
                        ALSA <span className="text-alsa-red">AUTO</span> - Profil
                    </h2>
                    <Link
                        href="/admin"
                        className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
                    >
                        &larr; Retour au Dashboard
                    </Link>
                </div>
            </header>

            {/* Content */}
            <main className="relative z-10 py-12 flex-grow">
                <div className="mx-auto max-w-4xl space-y-8 sm:px-6 lg:px-8">
                    <div className="bg-[#13161f]/95 backdrop-blur-xl p-4 shadow-2xl sm:rounded-2xl sm:p-8 border border-white/[0.07]">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="bg-[#13161f]/95 backdrop-blur-xl p-4 shadow-2xl sm:rounded-2xl sm:p-8 border border-white/[0.07]">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="bg-[#13161f]/95 backdrop-blur-xl p-4 shadow-2xl sm:rounded-2xl sm:p-8 border border-white/[0.07]">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </main>
        </div>
    );
}
