import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';

export default function Logo({ variant = 'dark', className = '', imgClass = 'h-12 md:h-14' }) {
  const isLight = variant === 'light';

  return (
    <Link to="/" className={`inline-flex shrink-0 items-center ${className}`} aria-label="AppZ Makers home">
      {isLight ? (
        <span className="inline-flex items-center rounded-xl bg-white px-3 py-2 shadow-sm">
          <img src={logo} alt="AppZ Makers" className={imgClass} />
        </span>
      ) : (
        <img src={logo} alt="AppZ Makers" className={`${imgClass} w-auto object-contain`} />
      )}
    </Link>
  );
}
