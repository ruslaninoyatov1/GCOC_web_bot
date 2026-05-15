export function getTelegramUser() {
  const telegram = (window as Window & {
    Telegram?: {
      WebApp?: {
        ready?: () => void;
        expand?: () => void;
        openLink?: (url: string, options?: { try_instant_view?: boolean }) => void;
        colorScheme?: 'light' | 'dark';
        initData?: string;
        initDataUnsafe?: {
          user?: {
            id?: number;
            first_name?: string;
            last_name?: string;
            username?: string;
            photo_url?: string;
          };
        };
      };
    };
  }).Telegram?.WebApp;

  telegram?.ready?.();
  telegram?.expand?.();

  const queryInitData = new URLSearchParams(window.location.search).get('tgInitData') ?? undefined;
  const initData = telegram?.initData || queryInitData;
  const user = telegram?.initDataUnsafe?.user;

  return {
    initData,
    telegramId: String(user?.id ?? '100000001'),
    firstName: user?.first_name ?? 'Demo',
    lastName: user?.last_name,
    username: user?.username ?? 'gameclub_demo',
    avatarUrl: user?.photo_url,
  };
}

export function openInExternalBrowser(path = '/admin') {
  const telegram = (window as Window & {
    Telegram?: {
      WebApp?: {
        initData?: string;
        openLink?: (url: string, options?: { try_instant_view?: boolean }) => void;
      };
    };
  }).Telegram?.WebApp;

  const targetUrl = new URL(path, window.location.origin);
  const currentInitData =
    telegram?.initData || new URLSearchParams(window.location.search).get('tgInitData');

  if (currentInitData) {
    targetUrl.searchParams.set('tgInitData', currentInitData);
  }

  if (telegram?.openLink) {
    telegram.openLink(targetUrl.toString());
    return;
  }

  window.open(targetUrl.toString(), '_blank', 'noopener,noreferrer');
}
