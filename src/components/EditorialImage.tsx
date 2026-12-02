import { useState } from 'react';
import { Leaf } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  imgClassName?: string;
}

export function EditorialImage({
  src,
  alt,
  caption,
  className = '',
  imgClassName = '',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div className="relative w-full h-full overflow-hidden rounded-lg bg-slate-200 border border-slate-200/80">
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover block ${imgClassName}`}
          />
        ) : (
          <div className="w-full h-full min-h-[240px] flex flex-col items-center justify-center gap-3 p-6 bg-gradient-to-br from-slate-100 via-slate-200/70 to-emerald-950/10 text-slate-600 text-center">
            <Leaf className="w-7 h-7 text-[#14532D]" aria-hidden="true" />
            <p className="text-sm font-medium text-slate-700 max-w-xs">{alt}</p>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2.5 text-xs font-serif italic text-slate-500 leading-relaxed">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
