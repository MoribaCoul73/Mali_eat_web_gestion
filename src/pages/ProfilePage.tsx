import { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Lock,
  Save,
  Loader2,
  Shield,
  KeyRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { userService } from '@/services/userService';
import { PageHeader, Card } from '@/components/ui';
import { ConfirmDialog } from '@/components/ConfirmDialog';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();

  const [profileForm, setProfileForm] = useState({
    nom: user?.nom ?? '',
    prenom: user?.prenom ?? '',
    telephone: user?.phone ?? '',
    profile: user?.profile ?? '',
  });
  const [passwordForm, setPasswordForm] = useState({
    ancienMotDePasse: '',
    nouveauMotDePasse: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await userService.updateProfile({
        nom: profileForm.nom,
        prenom: profileForm.prenom,
        telephone: profileForm.telephone,
        profile: profileForm.profile,
      });
      await refreshUser();
      toast.success('Profil mis à jour');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.ancienMotDePasse || !passwordForm.nouveauMotDePasse) {
      toast.error('Veuillez remplir les deux champs');
      return;
    }
    setSavingPassword(true);
    try {
      await userService.changePassword({
        ancienMotDePasse: passwordForm.ancienMotDePasse,
        nouveauMotDePasse: passwordForm.nouveauMotDePasse,
      });
      toast.success('Mot de passe modifié');
      setPasswordForm({ ancienMotDePasse: '', nouveauMotDePasse: '' });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDelete = async () => {
    try {
      await userService.deleteProfile();
      toast.success('Compte supprimé');
      window.location.href = '/login';
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    } finally {
      setShowDelete(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Profil"
        subtitle="Gérez vos informations personnelles"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile info */}
        <Card className="p-6">
          <h3 className="mb-4 text-base font-semibold text-slate-800">
            Informations personnelles
          </h3>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                {profileForm.profile ? (
                  <img
                    src={profileForm.profile}
                    alt=""
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-orange-500" />
                )}
              </div>
              <div className="flex-1">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  URL de l'avatar
                </label>
                <input
                  type="url"
                  value={profileForm.profile}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, profile: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Prénom
                </label>
                <input
                  type="text"
                  value={profileForm.prenom}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, prenom: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nom
                </label>
                <input
                  type="text"
                  value={profileForm.nom}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, nom: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={user?.email ?? ''}
                  disabled
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Téléphone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={profileForm.telephone}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      telephone: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Enregistrer
            </button>
          </form>
        </Card>

        {/* Password & security */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-800">
              <KeyRound className="h-5 w-5 text-slate-500" />
              Changer le mot de passe
            </h3>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Mot de passe actuel
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={passwordForm.ancienMotDePasse}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        ancienMotDePasse: e.target.value,
                      })
                    }
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={passwordForm.nouveauMotDePasse}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        nouveauMotDePasse: e.target.value,
                      })
                    }
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingPassword}
                className="flex items-center gap-2 rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-60"
              >
                {savingPassword ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Shield className="h-4 w-4" />
                )}
                Modifier
              </button>
            </form>
          </Card>

          <Card className="border-rose-200 p-6">
            <h3 className="mb-2 text-base font-semibold text-rose-700">
              Zone de danger
            </h3>
            <p className="mb-4 text-sm text-slate-600">
              Supprimer définitivement votre compte et toutes les données
              associées.
            </p>
            <button
              onClick={() => setShowDelete(true)}
              className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
            >
              Supprimer mon compte
            </button>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={showDelete}
        title="Supprimer votre compte ?"
        message="Cette action est irréversible. Toutes vos données seront définitivement supprimées."
        confirmLabel="Supprimer définitivement"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  );
}
