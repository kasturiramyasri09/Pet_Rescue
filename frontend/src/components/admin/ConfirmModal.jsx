import React from 'react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <h3 className="text-2xl font-semibold text-[#0C2B2C] mb-2">{title}</h3>
        <p className="text-[#4A5562] mb-6">{message}</p>
        {children && <div className="mb-6">{children}</div>}
        <div className="flex gap-4 justify-end">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#E3E7E6] px-6 py-2 font-semibold text-[#4A5562] hover:bg-[#F5FBF9] transition"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="rounded-xl bg-[#D96E8A] px-6 py-2 font-semibold text-white shadow hover:bg-[#c15d76] transition"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;



