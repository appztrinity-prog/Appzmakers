import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import fallbackLogo from '../../assets/logo.png';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function Logo({ variant = 'dark', className = '', imgClass = 'h-12 md:h-14' }) {
  const isLight = variant === 'light';

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);
  const uploadedLogo = resolveMediaUrl(settings.companyLogo);
  const src = uploadedLogo || fallbackLogo;
  const alt = settings.companyName || 'AppZ Makers';

  return (
    <Link to="/" className={`inline-flex shrink-0 items-center ${className}`} aria-label={`${alt} home`}>
      {isLight ? (
        <span className="inline-flex items-center rounded-xl bg-white px-3 py-2 shadow-sm">
          <img src={src} alt={alt} className={imgClass} />
        </span>
      ) : (
        <img src={src} alt={alt} className={`${imgClass} w-auto object-contain`} />
      )}
    </Link>
  );
}
