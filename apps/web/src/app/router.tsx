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
    element: <AppLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'clubs/:clubId', element: <ClubPage /> },
      { path: 'booking/slots', element: <SlotSelectionPage /> },
      { path: 'booking', element: <Navigate to="/booking/slots" replace /> },
      { path: 'booking/snacks', element: <SnackSelectionPage /> },
      { path: 'booking/summary', element: <BookingSummaryPage /> },
      { path: 'booking/qr/:bookingId', element: <BookingQrPage /> },
      { path: 'bookings/new', element: <Navigate to="/booking/slots" replace /> },
      { path: 'bookings/:bookingId', element: <BookingQrPage /> },
      { path: 'bookings', element: <MyBookingsPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'wallet', element: <WalletPage /> },
      { path: 'tournaments', element: <TournamentsPage /> },
      { path: 'friends', element: <FriendsPage /> },
      { path: 'promos', element: <PromosPage /> },
      { path: 'support', element: <SupportPage /> },
      { path: 'clubs', element: <Navigate to="/booking/slots" replace /> },
      { path: 'qr', element: <QrHubPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },
  {
    path: '/admin',
    element: <AdminRouteGuard />,
    errorElement: <NotFoundPage />,
    children: [
      {
        path: '',
        element: <AdminLayout />,
        errorElement: <NotFoundPage />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'bookings', element: <AdminBookingsPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'qr-scanner', element: <AdminQrScannerPage /> },
          { path: 'sessions', element: <AdminSessionsPage /> },
          { path: 'slots', element: <AdminSlotsPage /> },
          { path: 'snacks', element: <AdminSnacksPage /> },
          { path: 'pricing', element: <AdminPricingPage /> },
          { path: 'stats', element: <Navigate to="/admin/statistics" replace /> },
          { path: 'statistics', element: <AdminStatisticsPage /> },
          { path: 'ratings', element: <AdminRatingsPage /> },
          { path: 'tournaments', element: <AdminTournamentsPage /> },
          { path: 'settings', element: <AdminSettingsPage /> },
          { path: 'ads-vip', element: <AdminAdsVipPage /> },
          { path: 'announcements', element: <AdminAnnouncementsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);


