import { jsx as _jsx } from "react/jsx-runtime";
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AdminLayout } from '../components/layout/AdminLayout';
import { AdminRouteGuard } from '../components/shared/AdminRouteGuard';
import { AdminAdsVipPage } from '../pages/AdminAdsVipPage';
import { AdminAnnouncementsPage } from '../pages/AdminAnnouncementsPage';
import { AdminBookingsPage } from '../pages/AdminBookingsPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { AdminPricingPage } from '../pages/AdminPricingPage';
import { AdminRatingsPage } from '../pages/AdminRatingsPage';
import { AdminQrScannerPage } from '../pages/AdminQrScannerPage';
import { AdminSessionsPage } from '../pages/AdminSessionsPage';
import { AdminSnacksPage } from '../pages/AdminSnacksPage';
import { AdminSlotsPage } from '../pages/AdminSlotsPage';
import { AdminStatisticsPage } from '../pages/AdminStatisticsPage';
import { AdminTournamentsPage } from '../pages/AdminTournamentsPage';
import { AdminSettingsPage } from '../pages/AdminSettingsPage';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { BookingQrPage } from '../pages/BookingQrPage';
import { BookingSummaryPage } from '../pages/BookingSummaryPage';
import { ClubPage } from '../pages/ClubPage';
import { FriendsPage } from '../pages/FriendsPage';
import { HomePage } from '../pages/HomePage';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { ProfilePage } from '../pages/ProfilePage';
import { PromosPage } from '../pages/PromosPage';
import { QrHubPage } from '../pages/QrHubPage';
import { SlotSelectionPage } from '../pages/SlotSelectionPage';
import { SnackSelectionPage } from '../pages/SnackSelectionPage';
import { SupportPage } from '../pages/SupportPage';
import { TournamentsPage } from '../pages/TournamentsPage';
import { WalletPage } from '../pages/WalletPage';
export const router = createBrowserRouter([
    {
        path: '/',
        element: _jsx(AppLayout, {}),
        errorElement: _jsx(NotFoundPage, {}),
        children: [
            { index: true, element: _jsx(HomePage, {}) },
            { path: 'clubs/:clubId', element: _jsx(ClubPage, {}) },
            { path: 'booking/slots', element: _jsx(SlotSelectionPage, {}) },
            { path: 'booking', element: _jsx(Navigate, { to: "/booking/slots", replace: true }) },
            { path: 'booking/snacks', element: _jsx(SnackSelectionPage, {}) },
            { path: 'booking/summary', element: _jsx(BookingSummaryPage, {}) },
            { path: 'booking/qr/:bookingId', element: _jsx(BookingQrPage, {}) },
            { path: 'bookings/new', element: _jsx(Navigate, { to: "/booking/slots", replace: true }) },
            { path: 'bookings/:bookingId', element: _jsx(BookingQrPage, {}) },
            { path: 'bookings', element: _jsx(MyBookingsPage, {}) },
            { path: 'notifications', element: _jsx(NotificationsPage, {}) },
            { path: 'wallet', element: _jsx(WalletPage, {}) },
            { path: 'tournaments', element: _jsx(TournamentsPage, {}) },
            { path: 'friends', element: _jsx(FriendsPage, {}) },
            { path: 'promos', element: _jsx(PromosPage, {}) },
            { path: 'support', element: _jsx(SupportPage, {}) },
            { path: 'clubs', element: _jsx(Navigate, { to: "/booking/slots", replace: true }) },
            { path: 'qr', element: _jsx(QrHubPage, {}) },
            { path: 'profile', element: _jsx(ProfilePage, {}) },
            { path: '*', element: _jsx(NotFoundPage, {}) },
        ],
    },
    {
        path: '/admin/login',
        element: _jsx(AdminLoginPage, {}),
    },
    {
        path: '/admin',
        element: _jsx(AdminRouteGuard, {}),
        errorElement: _jsx(NotFoundPage, {}),
        children: [
            {
                path: '',
                element: _jsx(AdminLayout, {}),
                errorElement: _jsx(NotFoundPage, {}),
                children: [
                    { index: true, element: _jsx(AdminDashboardPage, {}) },
                    { path: 'bookings', element: _jsx(AdminBookingsPage, {}) },
                    { path: 'users', element: _jsx(AdminUsersPage, {}) },
                    { path: 'qr-scanner', element: _jsx(AdminQrScannerPage, {}) },
                    { path: 'sessions', element: _jsx(AdminSessionsPage, {}) },
                    { path: 'slots', element: _jsx(AdminSlotsPage, {}) },
                    { path: 'snacks', element: _jsx(AdminSnacksPage, {}) },
                    { path: 'pricing', element: _jsx(AdminPricingPage, {}) },
                    { path: 'stats', element: _jsx(Navigate, { to: "/admin/statistics", replace: true }) },
                    { path: 'statistics', element: _jsx(AdminStatisticsPage, {}) },
                    { path: 'ratings', element: _jsx(AdminRatingsPage, {}) },
                    { path: 'tournaments', element: _jsx(AdminTournamentsPage, {}) },
                    { path: 'settings', element: _jsx(AdminSettingsPage, {}) },
                    { path: 'ads-vip', element: _jsx(AdminAdsVipPage, {}) },
                    { path: 'announcements', element: _jsx(AdminAnnouncementsPage, {}) },
                    { path: '*', element: _jsx(NotFoundPage, {}) },
                ],
            },
        ],
    },
]);
