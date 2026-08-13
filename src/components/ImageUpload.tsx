import { useRef, useState, type ReactNode } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadService } from '@/services/uploadService';

interface ImageUploadProps {
  value?: string;
  onUploaded: (url: string) => void;
  onRemove?: () => void;
  className?: string;
  placeholder?: ReactNode;
  alt?: string;
  label?: string;
  hoverLabel?: string;
}

export function ImageUpload({
  value,
  onUploaded,
  onRemove,
  className = 'h-32 w-full',
  placeholder,
  alt = '',
  label = 'Cliquez pour envoyer',
  hoverLabel = 'Changer',
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Veuillez sélectionner une image');
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadService.uploadImage(file);
      onUploaded(url);
      toast.success('Image envoyée');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(
        error.response?.data?.message ?? "Échec de l'envoi de l'image"
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div
      className={`group relative flex cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 transition hover:border-orange-400 ${className}`}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />
      {value ? (
        <img src={value} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <div className="flex flex-col items-center gap-1 p-3 text-center text-slate-400">
          {placeholder ?? <Upload className="h-6 w-6" />}
          <span className="text-xs">{label}</span>
        </div>
      )}

      {uploading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40">
          <Loader2 className="h-6 w-6 animate-spin text-white" />
        </div>
      )}

      {value && !uploading && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-slate-900/0 opacity-0 transition group-hover:bg-slate-900/40 group-hover:opacity-100">
          <span className="rounded-lg bg-white/90 px-2 py-1 text-xs font-medium text-slate-700">
            {hoverLabel}
          </span>
          {onRemove && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="rounded-full bg-white/90 p-1 text-rose-600 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
