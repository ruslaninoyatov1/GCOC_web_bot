import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
import { StatusBadge } from '../components/shared/StatusBadge';
import { getBookingQr } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function BookingQrPage() {
  const { bookingId = '' } = useParams();
  const token = useAppStore((state) => state.token);

  const qrQuery = useQuery({
    queryKey: ['booking-qr', bookingId, token],
    queryFn: () => getBookingQr(bookingId, token!),
    enabled: Boolean(token && bookingId),
  });

  if (!bookingId) {
    return (
      <div className="py-20 text-center">
        <h2 className="mb-2 text-[24px] font-normal text-white">QR topilmadi</h2>
        <p className="font-['Inter'] text-[14px] text-[#9CA3AF]">Bron ID noto'g'ri yoki mavjud emas.</p>
      </div>
    );
  }

  if (qrQuery.isLoading) {
    return (
      <div className="flex flex-col gap-5 pb-32">
        <section className="surface-card p-6">
          <SkeletonBlock className="mb-4 h-6 w-40" />
          <SkeletonBlock className="mx-auto h-[240px] w-[240px]" />
          <SkeletonBlock className="mt-6 h-20 w-full" />
        </section>
      </div>
    );
  }

  if (qrQuery.isError || !qrQuery.data) {
    return (
      <div className="py-20 text-center">
        <h2 className="mb-2 text-[24px] font-normal text-white">Yuklashda xatolik</h2>
        <p className="font-['Inter'] text-[14px] text-[#9CA3AF]">QR ma'lumotlarini olishda muammo yuz berdi.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-32">
      <section className="surface-card overflow-hidden p-6">
        <div className="mb-5 text-center">
          <p className="eyebrow">Bron ruxsatnomasi</p>
          <h1 className="section-title mt-2">QR bron</h1>
          <p className="section-copy">Klubga borganingizda ushbu QR kodni adminga ko'rsating.</p>
        </div>

        <div className="relative mx-auto mb-5 flex w-full max-w-[320px] justify-center rounded-[28px] border border-[rgba(124,58,237,0.22)] bg-[#11141C] p-5 shadow-[0_0_30px_rgba(124,58,237,0.14)]">
          <div className="absolute left-3 top-3 h-6 w-6 border-l-2 border-t-2 border-[#A855F7]" />
          <div className="absolute right-3 top-3 h-6 w-6 border-r-2 border-t-2 border-[#A855F7]" />
          <div className="absolute bottom-3 left-3 h-6 w-6 border-b-2 border-l-2 border-[#A855F7]" />
          <div className="absolute bottom-3 right-3 h-6 w-6 border-b-2 border-r-2 border-[#A855F7]" />
          <div className="rounded-[24px] bg-white p-5 shadow-2xl">
            <img src={qrQuery.data.qrData} alt="Bron QR kodi" className="h-[220px] w-[220px] object-contain" />
          </div>
        </div>

        <div className="space-y-3 rounded-[24px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="font-['Inter'] text-[13px] text-[#9CA3AF]">Bron ID</span>
            <code className="text-[13px] font-normal text-white">{qrQuery.data.bookingCode}</code>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="font-['Inter'] text-[13px] text-[#9CA3AF]">Qo'lda kiritish kodi</span>
            <code className="max-w-[68%] break-all text-right text-[13px] font-normal text-[#A855F7]">
              {qrQuery.data.qrToken}
            </code>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="font-['Inter'] text-[13px] text-[#9CA3AF]">Holati</span>
            <StatusBadge status="confirmed" />
          </div>
        </div>
      </section>

      <section className="surface-card p-5">
        <div className="flex gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[rgba(124,58,237,0.12)] text-[18px] font-normal text-[#A855F7]">
            !
          </div>
          <div>
            <h3 className="mb-2 text-[16px] font-normal text-white">Muhim eslatma</h3>
            <p className="m-0 font-['Inter'] text-[14px] leading-7 text-[#9CA3AF]">
              Bron boshlanishidan 15 daqiqa ichida check-in qilinmasa, rezerv avtomatik no-show bo'lishi mumkin.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}


