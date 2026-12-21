import fullGreen from '../../assets/full green.png';
import fullWhite from '../../assets/full white.png';
import greenBlack from '../../assets/green&black.png';
import greenWhite from '../../assets/green&white.png';
import whiteGreen from '../../assets/white&green.png';
import fullBlack from '../../assets/full black.png';

type BrandLogoProps = {
  className?: string;
  compact?: boolean;
  variant?: 'black' | 'white' | 'greenBlack' | 'greenWhite' | 'whiteGreen' | 'green';
};

const logoVariants = {
  black: fullBlack,
  white: fullWhite,
  greenBlack,
  greenWhite,
  whiteGreen,
  green: fullGreen,
};

export default function BrandLogo({ className = '', compact = false, variant = 'black' }: BrandLogoProps) {
  return (
    <span className={`brand-logo ${compact ? 'brand-logo-compact' : ''} ${className}`.trim()}>
      <img className="brand-logo-image" src={logoVariants[variant]} alt="DawaGO" />
    </span>
  );
}
