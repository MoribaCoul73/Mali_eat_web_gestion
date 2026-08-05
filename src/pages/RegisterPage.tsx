import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Store,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';

export function RegisterPage() {
  const { registerRestaurant } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    phone: '',
    motDePasse: '',
    restaurantTitle: '',
    latitude: '',
    longitude: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.nom ||
      !form.prenom ||
      !form.email ||
      !form.phone ||
      !form.motDePasse ||
      !form.restaurantTitle
    ) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    setLoading(true);
    try {
      await registerRestaurant({
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
        phone: form.phone,
        motDePasse: form.motDePasse,
        restaurantTitle: form.restaurantTitle,
        location: {
          latitude: form.latitude ? parseFloat(form.latitude) : 0,
          longitude: form.longitude ? parseFloat(form.longitude) : 0,
          valid: true,
        },
      });
      toast.success('Compte créé. Veuillez vérifier votre OTP.');
      navigate('/verify-otp', {
        state: { emailOrPhone: form.email },
      });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(
        error.response?.data?.message ?? "Erreur lors de l'inscription"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-orange-50 px-6 py-12">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 overflow-hidden">
            <img src="/logo.png" alt="MaliEats" className="h-full w-full object-cover" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Créer votre restaurant
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Rejoignez MaliEats et gérez votre établissement en ligne.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                icon={<User className="h-5 w-5 text-slate-400" />}
                label="Prénom"
                value={form.prenom}
                onChange={(v) => handleChange('prenom', v)}
                placeholder="Jean"
              />
              <Field
                icon={<User className="h-5 w-5 text-slate-400" />}
                label="Nom"
                value={form.nom}
                onChange={(v) => handleChange('nom', v)}
                placeholder="Dupont"
              />
            </div>

            <Field
              icon={<Mail className="h-5 w-5 text-slate-400" />}
              label="Email"
              type="email"
              value={form.email}
              onChange={(v) => handleChange('email', v)}
              placeholder="email@exemple.com"
            />

            <Field
              icon={<Phone className="h-5 w-5 text-slate-400" />}
              label="Téléphone"
              value={form.phone}
              onChange={(v) => handleChange('phone', v)}
              placeholder="+33 6 12 34 56 78"
            />

            <Field
              icon={<Store className="h-5 w-5 text-slate-400" />}
              label="Nom du restaurant"
              value={form.restaurantTitle}
              onChange={(v) => handleChange('restaurantTitle', v)}
              placeholder="Le Petit Bistrot"
            />

            <Field
              icon={<Lock className="h-5 w-5 text-slate-400" />}
              label="Mot de passe"
              type="password"
              value={form.motDePasse}
              onChange={(v) => handleChange('motDePasse', v)}
              placeholder="••••••••"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                icon={<MapPin className="h-5 w-5 text-slate-400" />}
                label="Latitude (optionnel)"
                value={form.latitude}
                onChange={(v) => handleChange('latitude', v)}
                placeholder="48.8566"
              />
              <Field
                icon={<MapPin className="h-5 w-5 text-slate-400" />}
                label="Longitude (optionnel)"
                value={form.longitude}
                onChange={(v) => handleChange('longitude', v)}
                placeholder="2.3522"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-500 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Création...' : 'Créer mon restaurant'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Déjà inscrit ?{' '}
            <Link
              to="/login"
              className="font-semibold text-orange-600 hover:text-orange-700"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}

function Field({ icon, label, value, onChange, placeholder, type = 'text' }: FieldProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2">{icon}</span>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
        />
      </div>
    </div>
  );
}
