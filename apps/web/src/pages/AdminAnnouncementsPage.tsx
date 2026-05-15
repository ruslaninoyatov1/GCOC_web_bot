import { ChangeEvent, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createAdminAnnouncement, getAdminAnnouncements } from '../lib/api';
import { useAppStore } from '../store/app-store';
import { 
  Send, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  History, 
  Eye, 
  X,
  MessageSquare,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';

type AnnouncementFormState = {
  title: string;
  message: string;
  buttonText: string;
  buttonUrl: string;
  imageBase64?: string;
  imageFileName?: string;
  imageMimeType?: string;
};

const initialState: AnnouncementFormState = {
  title: '',
  message: '',
  buttonText: '',
  buttonUrl: '',
};

export function AdminAnnouncementsPage() {
  const token = useAppStore((state) => state.token);
  const setNotice = useAppStore((state) => state.setNotice);
  const queryClient = useQueryClient();
  const [form, setForm] = useState<AnnouncementFormState>(initialState);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const announcementsQuery = useQuery({
    queryKey: ['admin-announcements', token],
    queryFn: () => getAdminAnnouncements(token!),
    enabled: Boolean(token),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createAdminAnnouncement(
        {
          title: form.title.trim(),
          message: form.message.trim(),
          buttonText: form.buttonText.trim() || undefined,
          buttonUrl: form.buttonUrl.trim() || undefined,
          imageBase64: form.imageBase64,
          imageFileName: form.imageFileName,
          imageMimeType: form.imageMimeType,
        },
        token!,
      ),
    onSuccess: (announcement) => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements', token] });
      setNotice({
        tone: 'success',
        message: `Yangilik yuborildi: ${announcement.sentCount}/${announcement.recipientCount} foydalanuvchiga yetkazildi.`,
      });
      setForm(initialState);
      setImagePreview(null);
    },
    onError: (error) => {
      setNotice({
        tone: 'danger',
        message: error instanceof Error ? error.message : 'Announcement yuborilmadi.',
      });
    },
  });

  const previewText = useMemo(() => {
    return [form.title.trim(), form.message.trim()].filter(Boolean).join('\n\n');
  }, [form.message, form.title]);

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setNotice({ tone: 'warning', message: 'Rasm hajmi 10MB dan kichik bo\'lishi kerak.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      setForm((current) => ({
        ...current,
        imageBase64: result,
        imageFileName: file.name,
        imageMimeType: file.type,
      }));
      setImagePreview(result);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setForm(curr => ({ ...curr, imageBase64: undefined, imageFileName: undefined, imageMimeType: undefined }));
    setImagePreview(null);
  };

  return (
    <div className="flex flex-col gap-6 pb-24">
      <header className="mb-2">
        <p className="eyebrow">Admin Panel</p>
        <h1 className="text-[32px] font-normal tracking-tight text-white">Broadcast Markazi</h1>
        <p className="mt-2 text-[15px] text-[#9CA3AF]">
          Barcha foydalanuvchilarga Telegram va Ilova ichki bildirishnomalarini yuborish.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        {/* Editor Form */}
        <article className="surface-card p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--purple)]/10 text-[var(--purple-bright)]">
              <MessageSquare size={20} />
            </div>
            <h2 className="text-[18px] font-normal text-white">Xabar yaratish</h2>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Sarlavha</label>
              <input
                value={form.title}
                onChange={(e) => setForm(c => ({ ...c, title: e.target.value }))}
                placeholder="Masalan: Yangi turnir ro'yxatdan o'tish boshlandi!"
                className="h-[56px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-[15px] text-white outline-none focus:border-[var(--purple-bright)] transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Xabar matni</label>
              <textarea
                value={form.message}
                onChange={(e) => setForm(c => ({ ...c, message: e.target.value }))}
                placeholder="Xabar mazmunini batafsil yozing..."
                rows={6}
                className="w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 py-4 text-[15px] text-white outline-none focus:border-[var(--purple-bright)] transition-all resize-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1 flex items-center gap-2">
                  <LinkIcon size={12} /> Tugma matni
                </label>
                <input
                  value={form.buttonText}
                  onChange={(e) => setForm(c => ({ ...c, buttonText: e.target.value }))}
                  placeholder="Batafsil..."
                  className="h-[52px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-[14px] text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1 flex items-center gap-2">
                  <LinkIcon size={12} /> Tugma havolasi (URL)
                </label>
                <input
                  value={form.buttonUrl}
                  onChange={(e) => setForm(c => ({ ...c, buttonUrl: e.target.value }))}
                  placeholder="https://t.me/..."
                  className="h-[52px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-[14px] text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1 flex items-center gap-2">
                <ImageIcon size={12} /> Rasm (Majburiy emas)
              </label>
              <div className="relative group">
                {!imagePreview ? (
                  <label className="flex flex-col items-center justify-center h-32 w-full rounded-2xl border border-dashed border-white/10 bg-[#0B0D13] hover:border-[var(--purple-bright)]/40 hover:bg-[var(--purple)]/5 transition-all cursor-pointer group">
                    <ImageIcon className="mb-2 text-[#6B7280] group-hover:text-[var(--purple-bright)]" size={24} />
                    <span className="text-[13px] text-[#6B7280]">Rasm tanlash uchun bosing</span>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                ) : (
                  <div className="relative h-40 w-full rounded-2xl overflow-hidden border border-white/10">
                    <img src={imagePreview} alt="Upload" className="h-full w-full object-cover" />
                    <button 
                      onClick={clearImage}
                      className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur-md hover:bg-red-500 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={createMutation.isPending || !form.title.trim() || !form.message.trim()}
              onClick={() => createMutation.mutate()}
              className="flex h-[64px] w-full items-center justify-center gap-3 rounded-2xl bg-[#7C3AED] text-[16px] font-normal text-white shadow-[0_0_40px_rgba(124,58,237,0.3)] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {createMutation.isPending ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Yuborilmoqda...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Barcha foydalanuvchilarga yuborish
                </>
              )}
            </button>
          </div>
        </article>

        {/* Preview & History */}
        <div className="space-y-6">
          <article className="surface-card p-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cyan)]/10 text-[var(--cyan)]">
                <Eye size={20} />
              </div>
              <h2 className="text-[18px] font-normal text-white">Live Preview</h2>
            </div>

            {/* Telegram Style Preview */}
            <div className="max-w-[340px] mx-auto rounded-[20px] bg-[#17212b] overflow-hidden shadow-2xl">
              <div className="bg-[#242f3d] px-4 py-3 flex items-center gap-3 border-b border-black/10">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[var(--purple)] to-[var(--cyan)] flex items-center justify-center text-[11px] text-white">G</div>
                <div>
                  <p className="text-[14px] text-white leading-none">GCOS Bot</p>
                  <p className="text-[11px] text-[#6c7883] mt-0.5">bot</p>
                </div>
              </div>
              <div className="p-3">
                <div className="rounded-2xl bg-[#242f3d] overflow-hidden shadow-sm border border-black/5">
                  {imagePreview && (
                    <img src={imagePreview} alt="Preview" className="w-full h-auto max-h-[200px] object-cover" />
                  )}
                  <div className="p-3">
                    <p className="text-[15px] font-normal text-white leading-snug">
                      {form.title ? <b>{form.title}</b> : <span className="opacity-40 italic text-[14px]">Sarlavha...</span>}
                    </p>
                    <p className="mt-1.5 whitespace-pre-wrap text-[14px] text-[#cbd3da] leading-relaxed">
                      {form.message || <span className="opacity-40 italic">Xabar matni shu yerda ko'rinadi...</span>}
                    </p>
                    <div className="mt-2 flex justify-end">
                      <span className="text-[11px] text-[#6c7883]">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
                {form.buttonText && (
                  <div className="mt-2 rounded-xl bg-[#242f3d] py-2.5 px-4 text-center text-[14px] text-[#62b4ee] border border-black/10 hover:bg-[#2b3949] cursor-pointer transition-colors">
                    {form.buttonText}
                  </div>
                )}
              </div>
            </div>
          </article>

          <article className="surface-card p-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--orange)]/10 text-[var(--orange)]">
                <History size={20} />
              </div>
              <h2 className="text-[18px] font-normal text-white">Oxirgi broadcastlar</h2>
            </div>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 no-scrollbar">
              {announcementsQuery.isLoading ? (
                [1,2,3].map(i => <SkeletonBlock key={i} className="h-32 w-full rounded-2xl" />)
              ) : announcementsQuery.data?.length === 0 ? (
                <div className="py-12 text-center">
                   <p className="text-[#6B7280] text-[14px]">Hali hech qanday broadcast yuborilmagan.</p>
                </div>
              ) : (
                announcementsQuery.data?.map((ann) => (
                  <div key={ann.id} className="group rounded-2xl border border-white/5 bg-white/[0.02] p-4 hover:bg-white/[0.05] transition-all">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-[15px] font-normal text-white truncate max-w-[180px]">{ann.title}</h3>
                      <div className="flex items-center gap-1.5 text-[var(--success)]">
                         <CheckCircle2 size={14} />
                         <span className="text-[11px] font-normal">{ann.sentCount}/{ann.recipientCount}</span>
                      </div>
                    </div>
                    <p className="text-[13px] text-[#9CA3AF] line-clamp-2 mb-3 leading-relaxed">
                      {ann.message}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
                      <div className="flex items-center gap-2">
                        <Clock size={12} />
                        {new Date(ann.createdAt).toLocaleDateString()}
                      </div>
                      <span className="opacity-60">{ann.createdBy.firstName}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
