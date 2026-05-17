import logoFlat from '../assets/image/logo_flat.png';

interface DboaLogoProps {
  className?: string;
  alt?: string;
}

export function DboaLogo({ className = '', alt = '대한불교종단총연합회 DBOA' }: DboaLogoProps) {
  return <img src={logoFlat} alt={alt} className={className} width={120} height={48} decoding="async" />;
}
