import dboaLogo from '../assets/image/dboa_logo.png';

interface DboaLogoProps {
  className?: string;
  alt?: string;
}

export function DboaLogo({ className = '', alt = '대한불교종단총연합회 DBOA' }: DboaLogoProps) {
  return <img src={dboaLogo} alt={alt} className={className} decoding="async" />;
}
