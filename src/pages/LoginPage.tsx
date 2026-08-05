import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { setRememberMe as persistRememberMe } from '@/api/axios';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!phone || !password) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
  
    if (phone.length !== 8) {
      toast.error('Le numéro doit contenir exactement 8 chiffres.');
      return;
    }
  
    setLoading(true);
  
    try {
      const username = `+223${phone}`;

      persistRememberMe(rememberMe);
      await login({
        username,
        password,
      });
  
      toast.success('Connexion réussie');
      navigate('/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
  
      toast.error(
        error.response?.data?.message ?? 'Numéro ou mot de passe incorrect.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-orange-500 to-rose-500">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm overflow-hidden">
              <img src="/logo.png" alt="MaliEats" className="h-full w-full object-cover" />
            </div>
            <span className="text-2xl font-bold">MaliEats</span>
          </div>
          <div>
            <h1 className="text-4xl font-bold leading-tight">
              Gérez votre restaurant en toute simplicité
            </h1>
            <p className="mt-4 text-lg text-white/80">
              Suivez vos commandes, gérez vos plats et développez votre
              activité depuis un seul tableau de bord.
            </p>
          </div>
          <p className="text-sm text-white/60">
            La plateforme de gestion dédiée aux restaurateurs.
          </p>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Accueil
          </Link>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800">
              Connexion
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Accédez à votre espace de gestion restaurant.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
          <div>
  <label className="mb-1.5 block text-sm font-medium text-slate-700">
    Numéro de téléphone
  </label>

  <div className="flex">
    <div className="flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-100 px-4 text-sm font-medium text-slate-700">
      +223
    </div>

    <div className="relative flex-1">
      <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

      <input
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={8}
        value={phone}
        onChange={(e) => {
          const value = e.target.value.replace(/\D/g, '');
          setPhone(value);
        }}
        placeholder="70123456"
        className="w-full rounded-r-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
      />
    </div>
  </div>

  <p className="mt-1 text-xs text-slate-500">
    Entrez uniquement les 8 chiffres de votre numéro.
  </p>
</div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Se souvenir de moi
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-orange-600 hover:text-orange-700"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-500 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 focus:ring-2 focus:ring-orange-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Pas encore de compte ?{' '} Créer un restaurant en nous contactant
            {/* <Link
              to="/register"
              className="font-semibold text-orange-600 hover:text-orange-700"
            >
              Créer un restaurant
            </Link> */}
          </p>
        </div>
      </div>
    </div>
  );
}
