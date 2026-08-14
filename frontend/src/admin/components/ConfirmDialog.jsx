import Modal from './Modal';
import { FaExclamationTriangle } from 'react-icons/fa';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Delete',
  message = 'Are you sure? This action cannot be undone.',
  loading = false,
  confirmLabel,
  loadingLabel,
  danger = true,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={title}
      maxWidth="max-w-md"
      closeOnBackdrop={!loading}
    >
      <div className="text-center">
        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${danger ? 'bg-red-100' : 'bg-primary-50'}`}>
          <FaExclamationTriangle className={`text-xl ${danger ? 'text-red-500' : 'text-primary-600'}`} />
        </div>
        <p className="mb-6 text-gray-600 dark:text-gray-300">{message}</p>
        <div className="flex gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`flex-1 rounded-xl px-4 py-2.5 font-semibold text-white transition-colors disabled:opacity-60 ${
              danger ? 'bg-red-500 hover:bg-red-600' : 'bg-primary-700 hover:bg-primary-800'
            }`}
          >
            {loading ? (loadingLabel || 'Please wait…') : (confirmLabel || (danger ? 'Delete' : 'Confirm'))}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}
