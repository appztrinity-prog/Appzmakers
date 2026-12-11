import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import fallbackLogo from '../../assets/logo.png';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function Logo({
  variant = 'dark',
  className = '',
  imgClass = 'h-12 md:h-14',
  wrapperClass = 'rounded-2xl bg-white/95 px-4 py-2.5 shadow-lg shadow-black/10 ring-1 ring-white/40 backdrop-blur-md transition-all duration-300',
}) {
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
        <span className={`logo-light-badge inline-flex items-center ${wrapperClass}`}>
          <img src={src} alt={alt} className={`${imgClass} w-auto object-contain`} />
        </span>
      ) : (
        <img src={src} alt={alt} className={`${imgClass} w-auto object-contain`} />
      )}
    </Link>
  );
}
