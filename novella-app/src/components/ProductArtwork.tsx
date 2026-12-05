import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductArtworkProps {
  imageUrl: string;
  alt: string;
  className?: string;
}

function SvgBackdrop({
  bg = '#f5f2eb',
  alt,
  className,
  children,
}: {
  bg?: string;
  alt: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className ?? ''}`}
      style={{ backgroundColor: bg }}
      role="img"
      aria-label={alt}
    >
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill={bg} />
        <ellipse cx="160" cy="204" rx="88" ry="11" fill="#e2ddd3" />
        {children}
      </svg>
    </div>
  );
}

export function ProductArtwork({ imageUrl, alt, className = '' }: ProductArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl === 'svg:earbuds') {
    return (
      <SvgBackdrop bg="#f4f2ee" alt={alt} className={className}>
        <rect x="92" y="68" width="136" height="114" rx="28" fill="#24221f" />
        <rect x="92" y="106" width="136" height="4" fill="#3f3b36" />
        <rect x="136" y="103" width="48" height="10" rx="5" fill="#b18b58" />
        <circle cx="160" cy="148" r="4" fill="#a7d2a8" />
        <circle cx="132" cy="54" r="14" fill="#24221f" />
        <rect x="128" y="62" width="8" height="26" rx="4" fill="#3a3631" />
        <circle cx="188" cy="54" r="14" fill="#24221f" />
        <rect x="184" y="62" width="8" height="26" rx="4" fill="#3a3631" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:smartwatch') {
    return (
      <SvgBackdrop bg="#f3f0ea" alt={alt} className={className}>
        <rect x="138" y="28" width="44" height="184" rx="14" fill="#2f2c28" />
        <rect x="114" y="66" width="92" height="108" rx="24" fill="#1d1b18" stroke="#b18b58" strokeWidth="3" />
        <rect x="124" y="76" width="72" height="88" rx="16" fill="#2b2926" />
        <circle cx="160" cy="120" r="24" fill="none" stroke="#b18b58" strokeWidth="4" />
        <circle cx="160" cy="120" r="16" fill="none" stroke="#526b55" strokeWidth="4" strokeDasharray="72 30" />
        <text x="160" y="125" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">10:08</text>
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:speaker') {
    return (
      <SvgBackdrop bg="#f2efe9" alt={alt} className={className}>
        <rect x="108" y="42" width="104" height="156" rx="22" fill="#24221f" />
        <rect x="116" y="54" width="88" height="132" rx="16" fill="#35322e" />
        <circle cx="160" cy="94" r="22" fill="#24221f" stroke="#b18b58" strokeWidth="2.5" />
        <circle cx="160" cy="146" r="28" fill="#24221f" stroke="#57524b" strokeWidth="2" />
        <circle cx="160" cy="146" r="10" fill="#b18b58" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:headphones') {
    return (
      <SvgBackdrop bg="#f4f2ed" alt={alt} className={className}>
        <path d="M96 132 A64 64 0 0 1 224 132" fill="none" stroke="#24221f" strokeWidth="14" strokeLinecap="round" />
        <path d="M108 118 A52 52 0 0 1 212 118" fill="none" stroke="#b18b58" strokeWidth="4" strokeLinecap="round" />
        <rect x="78" y="116" width="32" height="58" rx="14" fill="#24221f" />
        <rect x="210" y="116" width="32" height="58" rx="14" fill="#24221f" />
        <rect x="102" y="124" width="10" height="42" rx="5" fill="#4f4a43" />
        <rect x="208" y="124" width="10" height="42" rx="5" fill="#4f4a43" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:makeup') {
    return (
      <SvgBackdrop bg="#f7f2ec" alt={alt} className={className}>
        <rect x="74" y="64" width="172" height="116" rx="10" fill="#24221f" />
        <rect x="84" y="74" width="152" height="96" rx="6" fill="#f5f2eb" />
        <circle cx="114" cy="102" r="16" fill="#d9b29c" />
        <circle cx="160" cy="102" r="16" fill="#b18b58" />
        <circle cx="206" cy="102" r="16" fill="#8b5a42" />
        <circle cx="114" cy="144" r="16" fill="#e6c8b6" />
        <circle cx="160" cy="144" r="16" fill="#c77f6b" />
        <circle cx="206" cy="144" r="16" fill="#634034" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:moisturizer') {
    return (
      <SvgBackdrop bg="#f5f3ef" alt={alt} className={className}>
        <path d="M124 62 L196 62 L188 168 L132 168 Z" fill="#ffffff" stroke="#d9d4ca" strokeWidth="2" />
        <rect x="136" y="168" width="48" height="24" rx="4" fill="#24221f" />
        <rect x="138" y="92" width="44" height="40" rx="3" fill="#f5f2eb" />
        <line x1="145" y1="106" x2="175" y2="106" stroke="#b18b58" strokeWidth="3" />
        <line x1="149" y1="116" x2="171" y2="116" stroke="#77736d" strokeWidth="2" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:lamp') {
    return (
      <SvgBackdrop bg="#f5f2eb" alt={alt} className={className}>
        <polygon points="108,118 212,118 192,48 128,48" fill="#ffffff" stroke="#dcd6cb" strokeWidth="2" />
        <rect x="155" y="118" width="10" height="22" fill="#b18b58" />
        <ellipse cx="160" cy="166" rx="34" ry="30" fill="#e3d8c7" stroke="#cabda9" strokeWidth="2" />
        <ellipse cx="160" cy="195" rx="28" ry="6" fill="#24221f" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:mug') {
    return (
      <SvgBackdrop bg="#f3f1ed" alt={alt} className={className}>
        <rect x="124" y="54" width="72" height="14" rx="6" fill="#24221f" />
        <path d="M126 68 L194 68 L186 190 L134 190 Z" fill="#c9c6c0" stroke="#9e9a93" strokeWidth="2" />
        <rect x="128" y="106" width="64" height="44" fill="#24221f" />
        <circle cx="160" cy="128" r="10" fill="#b18b58" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:stroller') {
    return (
      <SvgBackdrop bg="#f5f2eb" alt={alt} className={className}>
        <path d="M96 108 C96 64 148 56 174 88 L190 132 L114 132 Z" fill="#24221f" />
        <path d="M190 132 L214 58 L230 58" fill="none" stroke="#4f4a43" strokeWidth="6" strokeLinecap="round" />
        <line x1="122" y1="132" x2="108" y2="178" stroke="#4f4a43" strokeWidth="5" />
        <line x1="184" y1="132" x2="200" y2="178" stroke="#4f4a43" strokeWidth="5" />
        <circle cx="106" cy="182" r="15" fill="#24221f" stroke="#b18b58" strokeWidth="3" />
        <circle cx="202" cy="182" r="15" fill="#24221f" stroke="#b18b58" strokeWidth="3" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:blocks') {
    return (
      <SvgBackdrop bg="#f6f1e7" alt={alt} className={className}>
        <rect x="86" y="138" width="48" height="48" rx="4" fill="#d9b789" stroke="#b18b58" strokeWidth="2" />
        <rect x="138" y="138" width="48" height="48" rx="4" fill="#526b55" />
        <rect x="190" y="138" width="48" height="48" rx="4" fill="#c78c62" />
        <rect x="112" y="90" width="48" height="48" rx="4" fill="#e6cfa9" stroke="#b18b58" strokeWidth="2" />
        <polygon points="186,44 218,90 154,90" fill="#b94b42" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:kids-backpack') {
    return (
      <SvgBackdrop bg="#f0f3f7" alt={alt} className={className}>
        <path d="M136 56 A24 24 0 0 1 184 56" fill="none" stroke="#2f5275" strokeWidth="8" strokeLinecap="round" />
        <rect x="104" y="64" width="112" height="128" rx="26" fill="#3a638c" />
        <rect x="120" y="122" width="80" height="54" rx="12" fill="#e0a958" />
        <line x1="132" y1="136" x2="188" y2="136" stroke="#24221f" strokeWidth="3" />
        <circle cx="160" cy="100" r="11" fill="#ffffff" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:sneakers') {
    return (
      <SvgBackdrop bg="#f4f3ef" alt={alt} className={className}>
        <path d="M72 152 L114 96 L150 112 L238 140 C248 144 252 162 240 172 L72 172 Z" fill="#ffffff" stroke="#d2cdc4" strokeWidth="2.5" />
        <path d="M70 166 L246 166 L242 182 L70 182 Z" fill="#24221f" />
        <path d="M126 130 L176 146" stroke="#b18b58" strokeWidth="6" strokeLinecap="round" />
        <line x1="130" y1="106" x2="144" y2="112" stroke="#24221f" strokeWidth="3" />
        <line x1="142" y1="112" x2="156" y2="118" stroke="#24221f" strokeWidth="3" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:yogamat') {
    return (
      <SvgBackdrop bg="#f4f1f5" alt={alt} className={className}>
        <rect x="84" y="138" width="152" height="44" rx="18" fill="#6b4e71" />
        <ellipse cx="102" cy="160" rx="18" ry="22" fill="#84658b" stroke="#533b59" strokeWidth="3" />
        <ellipse cx="102" cy="160" rx="8" ry="10" fill="#3a273e" />
        <rect x="136" y="136" width="10" height="48" rx="3" fill="#24221f" />
        <rect x="184" y="136" width="10" height="48" rx="3" fill="#24221f" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:sunglasses') {
    return (
      <SvgBackdrop bg="#f6f3ed" alt={alt} className={className}>
        <rect x="68" y="92" width="76" height="54" rx="16" fill="#4f3524" />
        <rect x="76" y="100" width="60" height="38" rx="12" fill="#2b2824" />
        <rect x="176" y="92" width="76" height="54" rx="16" fill="#4f3524" />
        <rect x="184" y="100" width="60" height="38" rx="12" fill="#2b2824" />
        <path d="M144 108 Q160 98 176 108" fill="none" stroke="#b18b58" strokeWidth="6" strokeLinecap="round" />
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:book') {
    return (
      <SvgBackdrop bg="#f5f2eb" alt={alt} className={className}>
        <g transform="translate(96, 44) rotate(-4)">
          <rect x="0" y="0" width="124" height="154" rx="5" fill="#24221f" />
          <rect x="12" y="0" width="6" height="154" fill="#b18b58" />
          <rect x="34" y="34" width="66" height="34" rx="2" fill="#f5f2eb" />
          <line x1="42" y1="48" x2="92" y2="48" stroke="#24221f" strokeWidth="2.5" />
          <line x1="48" y1="56" x2="86" y2="56" stroke="#77736d" strokeWidth="2" />
        </g>
      </SvgBackdrop>
    );
  }

  if (imageUrl === 'svg:gourmet') {
    return (
      <SvgBackdrop bg="#f5efe7" alt={alt} className={className}>
        <rect x="82" y="74" width="156" height="114" rx="8" fill="#dfd3c2" stroke="#b18b58" strokeWidth="2" />
        <rect x="94" y="54" width="44" height="72" rx="5" fill="#526b55" />
        <rect x="148" y="64" width="38" height="62" rx="10" fill="#c98a3b" />
        <rect x="194" y="70" width="34" height="56" rx="4" fill="#24221f" />
        <rect x="82" y="120" width="156" height="14" fill="#b18b58" />
      </SvgBackdrop>
    );
  }

  if (failed || !imageUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#f5f2eb] text-[#77736d] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-7 h-7 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium max-w-[18ch]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
