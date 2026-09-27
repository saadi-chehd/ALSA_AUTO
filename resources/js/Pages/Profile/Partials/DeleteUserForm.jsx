import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function DeleteUserForm({ className = '' }) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef();

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const confirmUserDeletion = () => {
        setConfirmingUserDeletion(true);
    };

    const deleteUser = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);

        clearErrors();
        reset();
    };

    return (
        <section className={`space-y-6 ${className}`}>
            <header>
                <h2 className="text-lg font-medium text-white">
                    Supprimer le compte
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                    Une fois votre compte supprimé, toutes ses ressources et données
                    seront supprimées définitivement. Avant de supprimer votre compte,
                    veuillez télécharger toutes les données ou informations que vous souhaitez
                    conserver.
                </p>
            </header>

            <button onClick={confirmUserDeletion} className="bg-red-600 hover:bg-red-700 text-white font-semibold text-sm px-6 py-2.5 rounded-lg transition-all shadow-lg shadow-red-900/20">
                Supprimer le compte
            </button>

            <Transition show={confirmingUserDeletion} leave="duration-200">
                <Dialog
                    as="div"
                    id="modal"
                    className="fixed inset-0 z-50 flex transform items-center overflow-y-auto px-4 py-6 transition-all sm:px-0"
                    onClose={closeModal}
                >
                    <TransitionChild
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="absolute inset-0 bg-[#080a0f]/80 backdrop-blur-sm" />
                    </TransitionChild>

                    <TransitionChild
                        enter="ease-out duration-300"
                        enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        enterTo="opacity-100 translate-y-0 sm:scale-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                        leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                    >
                        <DialogPanel
                            className={`mb-6 transform overflow-hidden rounded-2xl bg-[#13161f] border border-white/[0.07] shadow-2xl transition-all sm:mx-auto sm:w-full sm:max-w-2xl`}
                        >
                            <form onSubmit={deleteUser} className="p-6">
                                <h2 className="text-lg font-medium text-white">
                                    Êtes-vous sûr de vouloir supprimer votre compte ?
                                </h2>

                                <p className="mt-1 text-sm text-gray-400">
                                    Une fois votre compte supprimé, toutes ses ressources et
                                    données seront supprimées définitivement. Veuillez entrer votre
                                    mot de passe pour confirmer que vous souhaitez supprimer définitivement
                                    votre compte.
                                </p>

                                <div className="mt-6">
                                    <label htmlFor="password" className="sr-only">Mot de passe</label>

                                    <input
                                        id="password"
                                        type="password"
                                        name="password"
                                        ref={passwordInput}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className="w-3/4 bg-[#1e222d] border border-white/[0.07] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500/30"
                                        placeholder="Mot de passe"
                                        autoFocus
                                    />

                                    {errors.password && <p className="mt-2 text-xs text-red-400">{errors.password}</p>}
                                </div>

                                <div className="mt-6 flex justify-end gap-3">
                                    <button type="button" onClick={closeModal} className="px-5 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors">
                                        Annuler
                                    </button>

                                    <button disabled={processing} className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold text-sm px-6 py-2.5 rounded-lg transition-all shadow-lg shadow-red-900/20">
                                        Supprimer le compte
                                    </button>
                                </div>
                            </form>
                        </DialogPanel>
                    </TransitionChild>
                </Dialog>
            </Transition>
        </section>
    );
}
