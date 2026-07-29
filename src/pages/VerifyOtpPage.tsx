import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '@/services/authService';

export function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const emailOrPhone =
    (location.state as { emailOrPhone?: string } | null)?.emailOrPhone ?? '';
  const [otp, setOtp] = useState('');
  const [identifier] = useState(emailOrPhone);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || !identifier) {
      toast.error('Veuillez saisir le code reçu');
      return;
    }
    setLoading(true);
    try {
      await authService.verifyOtp(identifier, otp);
      toast.success('Compte vérifié avec succès');
      navigate('/login');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Code OTP invalide');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!identifier) {
      toast.error('Identifiant manquant');
      return;
    }
    setResending(true);
    try {
      await authService.resendOtp({ emailOrPhone: identifier });
      toast.success('Code renvoyé');
    } catch {
      toast.error('Impossible de renvoyer le code');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-orange-50 px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Vérification OTP
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Un code a été envoyé à{' '}
            <span className="font-medium text-slate-700">{identifier}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Code de vérification
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="123456"
                className="w-full rounded-lg border border-slate-300 bg-white py-3 text-center text-2xl font-bold tracking-widest text-slate-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-500 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Vérification...' : 'Vérifier'}
            </button>
          </form>

          <button
            onClick={handleResend}
            disabled={resending}
            className="mt-4 flex w-full items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-orange-600"
          >
            <RefreshCw className={`h-4 w-4 ${resending ? 'animate-spin' : ''}`} />
            Renvoyer le code
          </button>

          <p className="mt-6 text-center text-sm text-slate-500">
            <Link
              to="/login"
              className="font-semibold text-orange-600 hover:text-orange-700"
            >
              Retour à la connexion
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
