import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { EmptyState } from '../components/shared/EmptyState';
import { getClubSlots, getClubs, updateAdminSlot } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function AdminPricingPage() {
  const token = useAppStore((state) => state.token);
  const setNotice = useAppStore((state) => state.setNotice);
  const queryClient = useQueryClient();

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-pricing'],
    queryFn: getClubs,
  });

  const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';

  const slotsQuery = useQuery({
    queryKey: ['admin-pricing-slots', clubId],
    queryFn: () => getClubSlots(clubId),
    enabled: Boolean(clubId),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { slotId: string; pricePerHour: number }) =>
      updateAdminSlot(
        payload.slotId,
        {
          pricePerHour: payload.pricePerHour,
        },
        token!,
      ),
    onSuccess: async (slot) => {
      setNotice({ message: `${slot.name} narxi yangilandi.`, tone: 'success' });
      await queryClient.invalidateQueries({ queryKey: ['admin-pricing-slots', clubId] });
      await queryClient.invalidateQueries({ queryKey: ['admin-slots', clubId] });
      await queryClient.invalidateQueries({ queryKey: ['club-slots', clubId] });
    },
  });

  if (!(slotsQuery.data ?? []).length) {
    return (
      <EmptyState
        title="No slots to price"
        description="Pricing page slotlar mavjud bo'lganda ishlaydi."
      />
    );
  }

  const presets = [90000, 120000, 150000, 200000];

  return (
    <div className="flex flex-col gap-5 pb-24">
      <section className="surface-card p-5">
        <div className="mb-5">
          <p className="eyebrow">Pricing Control</p>
          <h1 className="section-title">Narxlar boshqaruvi</h1>
          <p className="section-copy">
            Hozircha MVP pricing slot price per hour asosida boshqariladi. Keyin weekend va peak rate qo'shiladi.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {presets.map((price) => (
            <div key={price} className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-4">
              <span className="mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]">Preset</span>
              <strong className="text-[20px] font-normal text-[#A855F7]">{price.toLocaleString()}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-card p-5">
        <div className="mb-4">
          <p className="eyebrow">Slot Rates</p>
          <h2 className="section-title">Har bir slot uchun rate</h2>
        </div>
        <div className="space-y-3">
          {slotsQuery.data?.map((slot) => (
            <div key={slot.id} className="rounded-[20px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <strong className="block text-[16px] font-normal text-white">
                    {slot.name} ({slot.type.toUpperCase()})
                  </strong>
                  <span className="mt-1 block font-['Inter'] text-[13px] text-[#9CA3AF]">
                    Hozirgi rate: {slot.pricePerHour.toLocaleString()} so'm / hour
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {presets.map((price) => (
                  <button
                    key={price}
                    type="button"
                    className={`h-[40px] rounded-[12px] px-4 text-[12px] font-normal ${
                      slot.pricePerHour === price
                        ? 'bg-[#7C3AED] text-white'
                        : 'border border-[rgba(255,255,255,0.08)] bg-[#0B0D13] text-white'
                    }`}
                    onClick={() =>
                      updateMutation.mutate({
                        slotId: slot.id,
                        pricePerHour: price,
                      })
                    }
                  >
                    {price.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


