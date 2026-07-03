import React, { useState, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import API from '../api/axiosConfig';

const ClaimRequestModal = ({
  isOpen,
  onClose,
  reportId,
  claimType,     // 'FOUND' or 'LOST'
  reportType     // 'Lost' or 'Found'
}) => {
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // null | success | error
  const [error, setError] = useState('');

  const isLostReport = reportType?.toLowerCase() === 'lost';

  const title = isLostReport ? 'I Found This Pet' : 'This Is My Pet';

  const description = isLostReport
    ? 'Please provide details about where and how you found this pet.'
    : 'Please provide proof of ownership and any identifying details about this pet.';

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!notes.trim()) {
      setError('Please enter claim details');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Extract just the numeric part from reportId (in case it's in format 'report-18')
      const numericReportId = reportId.toString().replace(/\D/g, '');
      
      await API.post('/claims', {
        report_id: numericReportId,
        claim_type: claimType,              // MUST be 'FOUND' or 'LOST'
        claimant_notes: notes.trim()
      });

      setSubmitStatus('success');

      // Auto close modal after success
      setTimeout(() => {
        handleClose();
      }, 2000);

    } catch (err) {
      console.error('Error submitting claim:', err);
      setError(
        err.response?.data?.message ||
        'Failed to submit claim. Please try again.'
      );
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setNotes('');
      setError('');
      setSubmitStatus(null);
    }, 300);
  };

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={submitStatus === 'success' ? handleClose : () => {}}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:scale-95"
            >
              <Dialog.Panel className="relative bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
                <button
                  type="button"
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>

                <Dialog.Title className="text-lg font-semibold text-gray-900">
                  {title}
                </Dialog.Title>

                <p className="mt-2 text-sm text-gray-600">
                  {description}
                </p>

                {submitStatus === 'success' && (
                  <div className="mt-4 rounded-md bg-green-50 p-4">
                    <p className="text-sm font-medium text-green-800">
                      Your request has been sent successfully.
                      Our team will review it and contact you if needed.
                    </p>
                  </div>
                )}

                {submitStatus === 'error' && (
                  <div className="mt-4 rounded-md bg-red-50 p-4">
                    <p className="text-sm font-medium text-red-800">
                      {error}
                    </p>
                  </div>
                )}

                {submitStatus === null && (
                  <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Claim Details
                      </label>
                      <textarea
                        rows={4}
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder={
                          isLostReport
                            ? 'Where did you find the pet? Provide location and details...'
                            : 'Provide proof or identifying details of the pet...'
                        }
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        className="px-4 py-2 rounded-md border border-gray-300 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`px-4 py-2 rounded-md text-sm text-white ${
                          isSubmitting
                            ? 'bg-indigo-400 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-700'
                        }`}
                      >
                        {isSubmitting ? 'Submitting...' : 'Submit'}
                      </button>
                    </div>
                  </form>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default ClaimRequestModal;
