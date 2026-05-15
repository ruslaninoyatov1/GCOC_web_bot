import { NoticePayload } from '../../store/app-store';

type Props = {
  notice: NoticePayload;
  onClose: () => void;
};

export function ToastBanner({ notice, onClose }: Props) {
  return (
    <div
      className={`toast-banner toast-${notice.tone ?? 'info'}`}
      role="status"
      aria-live="polite"
    >
      <div>
        <strong>{(notice.tone ?? 'info').toUpperCase()}</strong>
        <p>{notice.message}</p>
      </div>
      <button type="button" className="toast-close-button" onClick={onClose} aria-label="Dismiss notification">
        Close
      </button>
    </div>
  );
}


