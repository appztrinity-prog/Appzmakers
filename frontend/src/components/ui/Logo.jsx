import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import fallbackLogo from '../../assets/logo.png';
import { homeApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function Logo({ variant = 'dark', className = '', imgClass = 'h-12 md:h-14' }) {
  const isLight = variant === 'light';

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = settingsRes?.data?.data || settingsRes?.data || {};
  const uploadedLogo = resolveMediaUrl(
    settings.companyLogo || settings.company_logo || ''
  );
  const src = uploadedLogo || fallbackLogo;

  return (
    <Link to="/" className={`inline-flex shrink-0 items-center ${className}`} aria-label="AppZ Makers home">
      {isLight ? (
        <span className="inline-flex items-center rounded-xl bg-white px-3 py-2 shadow-sm">
          <img src={src} alt="AppZ Makers" className={imgClass} />
        </span>
      ) : (
        <img src={src} alt="AppZ Makers" className={`${imgClass} w-auto object-contain`} />
      )}
    </Link>
  );
}
