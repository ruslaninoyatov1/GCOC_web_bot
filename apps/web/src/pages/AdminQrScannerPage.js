import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMutation } from '@tanstack/react-query';
import jsQR from 'jsqr';
import { useEffect, useRef, useState } from 'react';
import { adminCheckInByQr } from '../lib/api';
import { useAppStore } from '../store/app-store';
function extractQrToken(rawValue) {
    const trimmed = rawValue.trim().replace(/^\uFEFF/, ''); // Remove BOM if present
    try {
        const parsed = JSON.parse(trimmed);
        // Support various possible keys from different versions or formats
        return parsed.token || parsed.qrToken || parsed.bookingId || trimmed;
    }
    catch {
        // If not JSON, it might be the raw token itself
        return trimmed;
    }
}
function getCameraErrorMessage(error) {
    if (!(error instanceof Error)) {
        return "Kamerani ishga tushirib bo'lmadi. Kodni qo'lda kiriting.";
    }
    if (error.name === 'NotAllowedError' || /permission denied/i.test(error.message)) {
        return "Kamera ruxsati berilmagan. Telegram yoki brauzer sozlamalaridan kamera ruxsatini yoqing va qayta urinib ko'ring.";
    }
    if (error.name === 'NotFoundError') {
        return "Qurilmada kamera topilmadi. Boshqa qurilmada urinib ko'ring yoki kodni qo'lda kiriting.";
    }
    if (error.name === 'NotReadableError') {
        return "Kamera hozir boshqa dastur tomonidan ishlatilmoqda. Uni yoping va qayta urinib ko'ring.";
    }
    return error.message || "Kamerani ishga tushirib bo'lmadi. Kodni qo'lda kiriting.";
}
export function AdminQrScannerPage() {
    const token = useAppStore((state) => state.token);
    const setNotice = useAppStore((state) => state.setNotice);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const imageInputRef = useRef(null);
    const rafRef = useRef(null);
    const streamRef = useRef(null);
    const detectorRef = useRef(null);
    const scannerModeRef = useRef('jsqr');
    const [rawInput, setRawInput] = useState('');
    const [scannerError, setScannerError] = useState(null);
    const [cameraReady, setCameraReady] = useState(false);
    const [scannerEnabled, setScannerEnabled] = useState(false);
    const [imageScanError, setImageScanError] = useState(null);
    const [isReadingImage, setIsReadingImage] = useState(false);
    const checkInMutation = useMutation({
        mutationFn: (rawValue) => adminCheckInByQr(extractQrToken(rawValue), token),
        onSuccess: (booking) => {
            setNotice({
                message: `${booking.slot.name} muvaffaqiyatli check-in qilindi.`,
                tone: 'success',
            });
            setRawInput('');
        },
    });
    const handleReadFromImage = async (file) => {
        setImageScanError(null);
        setIsReadingImage(true);
        try {
            const fileUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result));
                reader.onerror = () => reject(new Error("Rasmni o'qib bo'lmadi."));
                reader.readAsDataURL(file);
            });
            const image = await new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => reject(new Error("Rasmni yuklab bo'lmadi."));
                img.src = fileUrl;
            });
            const canvas = canvasRef.current;
            if (!canvas) {
                throw new Error("Rasmni tahlil qilish uchun maydon tayyor emas.");
            }
            canvas.width = image.naturalWidth || image.width;
            canvas.height = image.naturalHeight || image.height;
            const context = canvas.getContext('2d', { willReadFrequently: true });
            if (!context) {
                throw new Error("Rasmni tahlil qilishni boshlash imkoni bo'lmadi.");
            }
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const result = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'dontInvert',
            });
            if (!result?.data) {
                throw new Error("QR topilmadi. Aniqroq screenshot yoki to'liq QR rasmni yuklang.");
            }
            checkInMutation.mutate(result.data);
        }
        catch (error) {
            setImageScanError(error instanceof Error ? error.message : "Rasmdan QR o'qib bo'lmadi.");
        }
        finally {
            setIsReadingImage(false);
            if (imageInputRef.current) {
                imageInputRef.current.value = '';
            }
        }
    };
    const isProcessingRef = useRef(false);
    useEffect(() => {
        isProcessingRef.current = checkInMutation.isPending;
    }, [checkInMutation.isPending]);
    useEffect(() => {
        if (!scannerEnabled) {
            setCameraReady(false);
            setScannerError(null);
            return;
        }
        let cancelled = false;
        const detectWithJsQr = async (video) => {
            const canvas = canvasRef.current;
            if (!canvas)
                return null;
            let width = video.videoWidth;
            let height = video.videoHeight;
            if (!width || !height)
                return null;
            // Downscale for faster processing if too large
            const maxDim = 640;
            if (width > maxDim || height > maxDim) {
                const ratio = Math.min(maxDim / width, maxDim / height);
                width = Math.floor(width * ratio);
                height = Math.floor(height * ratio);
            }
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            const context = canvas.getContext('2d', { willReadFrequently: true });
            if (!context)
                return null;
            context.drawImage(video, 0, 0, width, height);
            const imageData = context.getImageData(0, 0, width, height);
            const result = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'attemptBoth',
            });
            return result?.data ?? null;
        };
        const detectQr = async () => {
            const video = videoRef.current;
            if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
                return null;
            }
            if (scannerModeRef.current === 'barcode-detector' && detectorRef.current) {
                try {
                    const barcodes = await detectorRef.current.detect(video);
                    const match = barcodes.find((barcode) => barcode.rawValue);
                    if (match?.rawValue) {
                        return match.rawValue;
                    }
                }
                catch {
                    scannerModeRef.current = 'jsqr';
                }
            }
            return detectWithJsQr(video);
        };
        const startScanner = async () => {
            if (!navigator.mediaDevices?.getUserMedia) {
                setScannerError("Bu qurilmada kameraga ulanish qo'llab-quvvatlanmaydi. Kodni qo'lda kiriting.");
                return;
            }
            try {
                const BarcodeDetectorApi = window.BarcodeDetector;
                if (BarcodeDetectorApi) {
                    detectorRef.current = new BarcodeDetectorApi({
                        formats: ['qr_code'],
                    });
                    scannerModeRef.current = 'barcode-detector';
                }
                else {
                    scannerModeRef.current = 'jsqr';
                }
                streamRef.current = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: { ideal: 'environment' },
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                    },
                    audio: false,
                });
                if (!videoRef.current || cancelled) {
                    return;
                }
                videoRef.current.srcObject = streamRef.current;
                videoRef.current.setAttribute('playsinline', 'true');
                await videoRef.current.play();
                setCameraReady(true);
                setScannerError(null);
                const tick = async () => {
                    if (cancelled)
                        return;
                    if (!videoRef.current || isProcessingRef.current) {
                        rafRef.current = requestAnimationFrame(() => {
                            void tick();
                        });
                        return;
                    }
                    try {
                        const rawValue = await detectQr();
                        if (rawValue && !isProcessingRef.current) {
                            isProcessingRef.current = true;
                            checkInMutation.mutate(rawValue);
                        }
                    }
                    catch {
                        // continues
                    }
                    rafRef.current = requestAnimationFrame(() => {
                        void tick();
                    });
                };
                rafRef.current = requestAnimationFrame(() => {
                    void tick();
                });
            }
            catch (error) {
                setCameraReady(false);
                setScannerError(getCameraErrorMessage(error));
            }
        };
        void startScanner();
        return () => {
            cancelled = true;
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
            }
            rafRef.current = null;
            detectorRef.current = null;
            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            setCameraReady(false);
        };
    }, [scannerEnabled, token, setNotice]);
    return (_jsx("div", { className: "flex flex-col gap-5 pb-24", children: _jsxs("section", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-5", children: [_jsx("p", { className: "eyebrow", children: "Tezkor qabul qilish" }), _jsx("h1", { className: "section-title", children: "QR skaner" }), _jsx("p", { className: "section-copy", children: "Bronni kamera orqali skaner qiling yoki kodni qo'lda kiriting. Bu zal nazorati uchun eng tez oqim." })] }), _jsxs("div", { className: "mb-5 flex items-center justify-between gap-3 rounded-[20px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-4", children: [_jsxs("div", { children: [_jsx("p", { className: "mb-1 text-[15px] font-normal text-white", children: "Kamera boshqaruvi" }), _jsx("p", { className: "m-0 font-['Inter'] text-[13px] leading-6 text-[#9CA3AF]", children: "Kamerani kerak paytda yoqing va ish tugagach o'chiring." })] }), _jsx("button", { type: "button", className: `h-[46px] min-w-[124px] rounded-[16px] px-4 text-[14px] font-normal text-white transition ${scannerEnabled
                                ? 'bg-[rgba(239,68,68,0.14)] text-[#EF4444] border border-[rgba(239,68,68,0.22)]'
                                : 'bg-[#7C3AED] shadow-[0_0_20px_rgba(124,58,237,0.24)]'}`, onClick: () => setScannerEnabled((value) => !value), children: scannerEnabled ? "Skanerni o'chirish" : 'Skanerni yoqish' })] }), _jsxs("div", { className: "grid grid-cols-1 gap-5 xl:grid-cols-[0.95fr_1.05fr]", children: [_jsxs("article", { className: "rounded-[24px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4", children: [_jsxs("div", { className: "relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-[24px] border border-[rgba(168,85,247,0.22)] bg-black shadow-[0_0_24px_rgba(124,58,237,0.12)]", children: [_jsx("video", { ref: videoRef, className: "h-full w-full object-cover", muted: true, playsInline: true }), _jsx("canvas", { ref: canvasRef, className: "hidden" }), cameraReady ? (_jsxs("div", { className: "pointer-events-none absolute inset-0", children: [_jsx("div", { className: "absolute inset-8 rounded-[22px] border border-[rgba(168,85,247,0.5)]" }), _jsx("div", { className: "absolute left-8 right-8 top-1/2 h-[1px] bg-[#A855F7] shadow-[0_0_12px_rgba(168,85,247,0.8)]" })] })) : null, !scannerEnabled ? (_jsx("div", { className: "absolute inset-0 grid place-items-center bg-[rgba(11,13,19,0.88)] backdrop-blur-sm", children: _jsxs("div", { className: "text-center", children: [_jsx("p", { className: "text-[14px] font-normal text-white", children: "Skaner hozir o'chirilgan" }), _jsx("p", { className: "mt-2 text-[12px] text-[#9CA3AF]", children: "QR o'qish uchun yuqoridagi tugma orqali kamerani yoqing." })] }) })) : null, scannerEnabled && !cameraReady && !scannerError ? (_jsx("div", { className: "absolute inset-0 grid place-items-center bg-[rgba(11,13,19,0.82)] backdrop-blur-sm", children: _jsx("p", { className: "text-[13px] font-normal text-white", children: "Kamera ulanmoqda..." }) })) : null] }), scannerEnabled && scannerError ? (_jsxs("div", { className: "mt-4 rounded-[18px] border border-[rgba(239,68,68,0.18)] bg-[rgba(239,68,68,0.08)] p-4", children: [_jsx("strong", { className: "block text-[14px] font-normal text-[#EF4444]", children: "Skaner ishga tushmadi" }), _jsx("p", { className: "mt-1 mb-0 font-['Inter'] text-[13px] leading-6 text-[#9CA3AF]", children: scannerError }), _jsx("button", { type: "button", className: "mt-3 h-[40px] rounded-[12px] border border-[rgba(239,68,68,0.22)] px-4 text-[13px] font-normal text-[#EF4444] transition hover:bg-[rgba(239,68,68,0.08)]", onClick: () => {
                                                setScannerEnabled(false);
                                                window.setTimeout(() => setScannerEnabled(true), 80);
                                            }, children: "Qayta urinish" })] })) : scannerEnabled ? (_jsxs("div", { className: "mt-4 rounded-[18px] border border-[rgba(16,185,129,0.18)] bg-[rgba(16,185,129,0.08)] p-4", children: [_jsx("strong", { className: "block text-[14px] font-normal text-[#10B981]", children: "Kamera tayyor" }), _jsx("p", { className: "mt-1 mb-0 font-['Inter'] text-[13px] leading-6 text-[#9CA3AF]", children: "QR kodni kamera markazi ichida ushlab turing. Skaner avtomatik o'qiydi." })] })) : (_jsxs("div", { className: "mt-4 rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#0B0D13] p-4", children: [_jsx("strong", { className: "block text-[14px] font-normal text-white", children: "Qo'lda boshqaruv" }), _jsx("p", { className: "mt-1 mb-0 font-['Inter'] text-[13px] leading-6 text-[#9CA3AF]", children: "Kamerani faqat kerak bo'lganda yoqish mumkin. Hozircha qo'lda kiritish maydoni ham ishlaydi." })] }))] }), _jsxs("article", { className: "space-y-4", children: [_jsxs("div", { className: "rounded-[24px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4", children: [_jsx("p", { className: "mb-2 text-[12px] font-normal uppercase tracking-[0.18em] text-[#6B7280]", children: "Qo'lda kiritish kodi" }), _jsxs("div", { className: "flex gap-2", children: [_jsx("input", { className: "h-[52px] flex-1 rounded-[16px] border border-[rgba(255,255,255,0.06)] bg-[#0B0D13] px-4 text-[14px] text-white", value: rawInput, onChange: (event) => setRawInput(event.target.value), placeholder: "QR token yoki bron ID sini kiriting" }), _jsx("button", { type: "button", className: "h-[52px] rounded-[16px] bg-[#7C3AED] px-5 text-[14px] font-normal text-white disabled:opacity-60", disabled: !rawInput || checkInMutation.isPending, onClick: () => checkInMutation.mutate(rawInput), children: checkInMutation.isPending ? 'Tekshirilmoqda' : 'Qabul qilish' })] })] }), _jsxs("div", { className: "rounded-[24px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4", children: [_jsx("p", { className: "mb-2 text-[12px] font-normal uppercase tracking-[0.18em] text-[#6B7280]", children: "Rasmdan o'qish" }), _jsx("p", { className: "mb-3 font-['Inter'] text-[13px] leading-6 text-[#9CA3AF]", children: "Kamera ochilmasa, QR code skrinshoti yoki rasmini yuklang." }), _jsx("input", { ref: imageInputRef, type: "file", accept: "image/*", className: "hidden", onChange: (event) => {
                                                const file = event.target.files?.[0];
                                                if (file) {
                                                    void handleReadFromImage(file);
                                                }
                                            } }), _jsx("button", { type: "button", className: "h-[48px] w-full rounded-[16px] border border-[rgba(168,85,247,0.22)] bg-[rgba(124,58,237,0.08)] px-4 text-[14px] font-normal text-white transition hover:border-[rgba(168,85,247,0.34)] disabled:opacity-60", disabled: isReadingImage || checkInMutation.isPending, onClick: () => imageInputRef.current?.click(), children: isReadingImage ? "Rasm o'qilmoqda..." : 'QR rasmini yuklash' }), imageScanError ? (_jsx("p", { className: "mt-3 mb-0 font-['Inter'] text-[13px] leading-6 text-[#EF4444]", children: imageScanError })) : null] }), checkInMutation.data ? (_jsxs("div", { className: "rounded-[24px] border border-[rgba(16,185,129,0.18)] bg-[rgba(16,185,129,0.08)] p-4", children: [_jsx("p", { className: "mb-1 text-[12px] font-normal uppercase tracking-[0.18em] text-[#10B981]", children: "Muvaffaqiyatli" }), _jsx("strong", { className: "block text-[18px] font-normal text-white", children: checkInMutation.data.slot.name }), _jsxs("p", { className: "mt-2 mb-0 font-['Inter'] text-[13px] leading-6 text-[#D1D5DB]", children: [checkInMutation.data.club.name, " . ", checkInMutation.data.status] })] })) : null, checkInMutation.isError ? (_jsxs("div", { className: "rounded-[24px] border border-[rgba(239,68,68,0.18)] bg-[rgba(239,68,68,0.08)] p-4", children: [_jsx("p", { className: "mb-1 text-[12px] font-normal uppercase tracking-[0.18em] text-[#EF4444]", children: "Xatolik" }), _jsx("p", { className: "m-0 font-['Inter'] text-[13px] leading-6 text-[#D1D5DB]", children: checkInMutation.error instanceof Error
                                                ? checkInMutation.error.message === 'Booking is already checked in'
                                                    ? "Ushbu bron allaqachon tasdiqlangan."
                                                    : checkInMutation.error.message
                                                : "Bron topilmadi yoki kod yaroqsiz." })] })) : null, _jsxs("div", { className: "rounded-[24px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4", children: [_jsx("h3", { className: "mb-3 text-[16px] font-normal text-white", children: "Ehtimoliy holatlar" }), _jsx("div", { className: "space-y-3", children: [
                                                {
                                                    title: 'Bron topilmadi',
                                                    copy: "Kod noto'g'ri yoki bron mavjud emas.",
                                                },
                                                {
                                                    title: 'Muddati tugagan yoki bekor qilingan',
                                                    copy: "No-show yoki bekor qilingan bronni qabul qilib bo'lmaydi.",
                                                },
                                                {
                                                    title: 'Oldin qabul qilingan',
                                                    copy: "Bu bron avvalroq check-in qilingan bo'lishi mumkin.",
                                                },
                                            ].map((item) => (_jsxs("div", { className: "rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#0B0D13] px-4 py-3", children: [_jsx("strong", { className: "block text-[14px] font-normal text-white", children: item.title }), _jsx("p", { className: "mt-1 mb-0 font-['Inter'] text-[12px] leading-6 text-[#9CA3AF]", children: item.copy })] }, item.title))) })] })] })] })] }) }));
}
