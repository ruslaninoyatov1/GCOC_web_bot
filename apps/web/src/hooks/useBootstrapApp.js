import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { authenticateTelegram, getMyBookings, getProfile } from '../lib/api';
import { getTelegramUser } from '../lib/telegram';
import { useAppStore } from '../store/app-store';
export function useBootstrapApp() {
    const token = useAppStore((state) => state.token);
    const bootstrapped = useAppStore((state) => state.bootstrapped);
    const setToken = useAppStore((state) => state.setToken);
    const setUser = useAppStore((state) => state.setUser);
    const setBootstrapped = useAppStore((state) => state.setBootstrapped);
    const setNotice = useAppStore((state) => state.setNotice);
    const authAttemptedRef = useRef(false);
    const initDataNoticeShownRef = useRef(false);
    const profileNoticeShownRef = useRef(false);
    const bootstrapReleasedRef = useRef(false);
    const authMutation = useMutation({
        mutationFn: authenticateTelegram,
        onSuccess: (response) => {
            bootstrapReleasedRef.current = true;
            setToken(response.accessToken);
            setUser(response.user);
            setBootstrapped(true);
        },
        onError: () => {
            bootstrapReleasedRef.current = true;
            setNotice({ message: 'Telegram login fallback mode is active.', tone: 'warning' });
            setBootstrapped(true);
        },
    });
    useEffect(() => {
        if (token || bootstrapped || authAttemptedRef.current || authMutation.isPending || authMutation.isSuccess) {
            return;
        }
        authAttemptedRef.current = true;
        const telegramPayload = getTelegramUser();
        if (!telegramPayload.initData && !initDataNoticeShownRef.current) {
            initDataNoticeShownRef.current = true;
            setNotice({
                message: 'Telegram Web App initData topilmadi. Local fallback mode ishlayapti.',
                tone: 'warning',
            });
        }
        authMutation.mutate(telegramPayload);
    }, [
        authMutation.isPending,
        authMutation.isSuccess,
        authMutation.mutate,
        bootstrapped,
        setNotice,
        token,
    ]);
    useEffect(() => {
        if (bootstrapped || bootstrapReleasedRef.current) {
            return;
        }
        const timeout = window.setTimeout(() => {
            if (bootstrapReleasedRef.current || bootstrapped) {
                return;
            }
            bootstrapReleasedRef.current = true;
            setNotice({
                message: 'Bootstrap timeout. App fallback mode activated.',
                tone: 'warning',
            });
            setBootstrapped(true);
        }, 9000);
        return () => window.clearTimeout(timeout);
    }, [bootstrapped, setBootstrapped, setNotice]);
    const profileQuery = useQuery({
        queryKey: ['auth', 'me', token],
        queryFn: () => getProfile(token),
        enabled: Boolean(token),
        staleTime: 60_000,
    });
    useEffect(() => {
        if (profileQuery.data) {
            setUser(profileQuery.data);
            if (!profileQuery.data.registrationCompleted && !profileNoticeShownRef.current) {
                profileNoticeShownRef.current = true;
                setNotice({
                    message: "Profil to'liq emas. Botga qaytib /start orqali registratsiyani yakunlang.",
                    tone: 'warning',
                });
            }
        }
    }, [profileQuery.data, setNotice, setUser]);
    useQuery({
        queryKey: ['my-bookings-preview', token],
        queryFn: () => getMyBookings(token),
        enabled: Boolean(token),
        staleTime: 20_000,
    });
    return {
        isBootstrapping: !bootstrapped && authMutation.isPending,
    };
}
