import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center px-[20px] py-20 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-line bg-bg-1 text-[32px]">
        404
      </div>
      <h1 className="text-[28px] font-normal text-white mb-2">Sahifa topilmadi</h1>
      <p className="text-[14px] text-muted mb-8 max-w-sm">
        Bu yo'l mavjud emas yoki eski link bo'lishi mumkin. Asosiy sahifaga qayting.
      </p>
      <Link
        to="/"
        className="flex h-[52px] items-center justify-center rounded-[16px] bg-primary px-8 text-white font-normal"
      >
        Asosiy sahifa
      </Link>
    </div>
  );
}


