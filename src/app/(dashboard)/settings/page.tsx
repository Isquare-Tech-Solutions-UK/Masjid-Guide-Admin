'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import MyMasjidTabs, { tabOf, type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import MasjidDetailsTab from '@/components/my-masjid/MasjidDetailsTab';
import DonationsBankTab from '@/components/bank/DonationsBankTab';
import ChannelsTab from '@/components/channels/ChannelsTab';
import { PlusIcon, EditIcon } from '@/components/ui/Icons';
import { getDonationCauses, createDonationCause, updateDonationCause, deleteDonationCause } from '@/lib/api/settings';

const LoadingSkeleton = () => (
  <div className="border border-[#e2e8f0] rounded-[24px] p-[24px] flex flex-col gap-[24px] animate-pulse">
    <div className="h-6 w-48 bg-[#e2e8f0] rounded" />
    <div className="h-[2px] bg-[#f6f6f6] rounded-[2px]" />
    <div className="flex gap-[24px]">
      <div className="flex flex-col gap-[24px] flex-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col gap-[8px]">
            <div className="h-4 w-32 bg-[#e2e8f0] rounded" />
            <div className="h-[48px] bg-[#e2e8f0] rounded-[12px]" />
          </div>
        ))}
      </div>
      <div className="flex-1 flex justify-center pt-[40px]">
        <div className="w-[56px] h-[56px] bg-[#e2e8f0] rounded-[16px]" />
      </div>
    </div>
  </div>
);

const Toast = ({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-[12px] shadow-lg text-white font-inter font-medium text-[15px] transition-all ${
        type === 'success' ? 'bg-[var(--brand)]' : 'bg-[#dc2626]'
      }`}
    >
      {type === 'success' ? (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 10L8 14L16 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" stroke="white" strokeWidth="2" /><path d="M10 6V10M10 14H10.01" stroke="white" strokeWidth="2" strokeLinecap="round" /></svg>
      )}
      {message}
    </div>
  );
};

function SettingsPageContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<MyMasjidTab>(() => tabOf(searchParams.get('tab')));
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Donation Causes / Quick Settings state
  const [causesList, setCausesList] = useState<{ name: string }[]>([]);
  const [loadingCauses, setLoadingCauses] = useState(false);
  const [isAddingCause, setIsAddingCause] = useState(false);
  const [newCauseInput, setNewCauseInput] = useState('');
  const [savingNewCause, setSavingNewCause] = useState(false);
  const [editingCauseName, setEditingCauseName] = useState<string | null>(null);
  const [editCauseInput, setEditCauseInput] = useState('');
  const [savingEditCause, setSavingEditCause] = useState(false);
  const [deletingCauseName, setDeletingCauseName] = useState<string | null>(null);
  const [deletingCause, setDeletingCause] = useState(false);

  const fetchDonationCauses = useCallback(async () => {
    try {
      setLoadingCauses(true);
      const causes = await getDonationCauses();
      const formatted = causes.map(name => ({ name }));
      setCausesList(formatted);
    } catch (err) {
      console.error('Failed to load donation causes', err);
      setToast({ message: 'Failed to load donation causes', type: 'error' });
    } finally {
      setLoadingCauses(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'quick') {
      fetchDonationCauses();
    }
  }, [activeTab, fetchDonationCauses]);

  const handleAddCauseSubmit = async () => {
    if (!newCauseInput.trim()) {
      setToast({ message: 'Please enter a cause name', type: 'error' });
      return;
    }
    try {
      setSavingNewCause(true);
      const updatedCauses = await createDonationCause(newCauseInput.trim());
      setCausesList(updatedCauses.map(name => ({ name })));
      setNewCauseInput('');
      setIsAddingCause(false);
      setToast({ message: 'Donation cause added successfully', type: 'success' });
    } catch (err) {
      console.error('Failed to add donation cause:', err);
      setToast({ message: (err instanceof Error ? err.message : undefined) ||'Failed to add donation cause', type: 'error' });
    } finally {
      setSavingNewCause(false);
    }
  };

  const handleStartEditCause = (causeName: string) => {
    setEditingCauseName(causeName);
    setEditCauseInput(causeName);
  };

  const handleSaveEditCause = async () => {
    if (!editingCauseName) return;
    if (!editCauseInput.trim()) {
      setToast({ message: 'Please enter a valid cause name', type: 'error' });
      return;
    }
    try {
      setSavingEditCause(true);
      const updatedCauses = await updateDonationCause(editingCauseName, editCauseInput.trim());
      setCausesList(updatedCauses.map(name => ({ name })));
      setEditingCauseName(null);
      setEditCauseInput('');
      setToast({ message: 'Donation cause updated successfully', type: 'success' });
    } catch (err) {
      console.error('Failed to update donation cause:', err);
      setToast({ message: (err instanceof Error ? err.message : undefined) ||'Failed to update donation cause', type: 'error' });
    } finally {
      setSavingEditCause(false);
    }
  };

  const handleConfirmDeleteCause = async () => {
    if (!deletingCauseName) return;
    try {
      setDeletingCause(true);
      const updatedCauses = await deleteDonationCause(deletingCauseName);
      setCausesList(updatedCauses.map(name => ({ name })));
      setDeletingCauseName(null);
      setToast({ message: 'Donation cause deleted successfully', type: 'success' });
    } catch (err) {
      console.error('Failed to delete donation cause:', err);
      setToast({ message: (err instanceof Error ? err.message : undefined) ||'Failed to delete donation cause', type: 'error' });
    } finally {
      setDeletingCause(false);
    }
  };


  if (activeTab === 'masjid') return <MasjidDetailsTab onTab={setActiveTab} />;
  if (activeTab === 'bank') return <DonationsBankTab onTab={setActiveTab} />;
  if (activeTab === 'channels') return <ChannelsTab onTab={setActiveTab} />;

  return (
    <div className="flex flex-col gap-[24px]">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <PageHeader eyebrow="Home  /  My Masjid" title="My Masjid" />
      <MyMasjidTabs active={activeTab} onChange={setActiveTab} />

      {/* Quick Settings / Donation Causes Tab */}
      {activeTab === 'quick' && (
        loadingCauses ? (
          <LoadingSkeleton />
        ) : (
          <div className="border border-[#e2e8f0] rounded-[24px] p-[24px] flex flex-col gap-[24px] bg-white">
            {/* Header section */}
            <div className="flex items-start justify-between gap-[16px]">
              <div className="flex flex-col gap-[4px]">
                <h2 className="font-inter font-semibold text-[20px] text-[#36394a]">Donation Cause</h2>
                <p className="font-inter text-[15px] text-[#666d80]">
                  Manage the donation categories displayed in the mobile application
                </p>
              </div>
              {!isAddingCause && (
                <button
                  onClick={() => { setIsAddingCause(true); setNewCauseInput(''); }}
                  className="h-[44px] px-[20px] bg-[var(--brand)] text-white rounded-[12px] font-inter font-medium text-[15px] hover:bg-[#065d29] transition-colors flex items-center gap-[8px] cursor-pointer shrink-0"
                >
                  <PlusIcon size={18} />
                  <span>Add Cause</span>
                </button>
              )}
            </div>

            {/* Inline Add Cause Form (Image 3 Figma) */}
            {isAddingCause && (
              <div className="flex items-center gap-[12px] p-[16px] bg-[#f9fafb] border border-[#e2e8f0] rounded-[16px]">
                <input
                  type="text"
                  placeholder="eg., Masjid Development"
                  value={newCauseInput}
                  onChange={(e) => setNewCauseInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCauseSubmit()}
                  className="form-field h-[48px] flex-1 text-[15px]"
                  autoFocus
                />
                <button
                  onClick={handleAddCauseSubmit}
                  disabled={savingNewCause}
                  className="h-[44px] px-[24px] bg-[var(--brand)] text-white rounded-[12px] font-inter font-medium text-[15px] hover:bg-[#065d29] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {savingNewCause ? 'Adding...' : 'Add Cause'}
                </button>
                <button
                  onClick={() => { setIsAddingCause(false); setNewCauseInput(''); }}
                  disabled={savingNewCause}
                  className="h-[44px] px-[20px] border border-[#e2e8f0] text-[#4b4b4b] rounded-[12px] font-inter font-medium text-[15px] hover:bg-white transition-colors cursor-pointer shrink-0"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Cause Items List */}
            <div className="flex flex-col gap-[12px]">
              {causesList.length === 0 ? (
                <div className="text-center py-[48px] text-[#666d80] font-inter">
                  No donation causes configured. Click &quot;+ Add Cause&quot; above to create one.
                </div>
              ) : (
                causesList.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-[16px] border border-[#e2e8f0] rounded-[14px] bg-white hover:border-[#cbd5e1] transition-all"
                  >
                    {editingCauseName === item.name ? (
                      /* Inline Edit Cause Form (Image 4 Figma) */
                      <div className="flex items-center gap-[12px] w-full">
                        <div className="text-[#94a3b8] cursor-grab shrink-0">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="9" cy="5" r="1" fill="currentColor"/><circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="19" r="1" fill="currentColor"/>
                            <circle cx="15" cy="5" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="19" r="1" fill="currentColor"/>
                          </svg>
                        </div>
                        <input
                          type="text"
                          value={editCauseInput}
                          onChange={(e) => setEditCauseInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveEditCause()}
                          className="form-field h-[44px] flex-1 text-[15px]"
                          autoFocus
                        />
                        <button
                          onClick={handleSaveEditCause}
                          disabled={savingEditCause}
                          className="h-[40px] px-[20px] bg-[var(--brand)] text-white rounded-[10px] font-inter font-medium text-[14px] hover:bg-[#065d29] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          {savingEditCause ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={() => { setEditingCauseName(null); setEditCauseInput(''); }}
                          disabled={savingEditCause}
                          className="h-[40px] px-[16px] border border-[#e2e8f0] text-[#4b4b4b] rounded-[10px] font-inter font-medium text-[14px] hover:bg-[#f6f6f6] transition-colors cursor-pointer shrink-0"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      /* Row Display Mode (Image 2 Figma) */
                      <>
                        <div className="flex items-center gap-[16px]">
                          {/* Drag Handle Icon :: */}
                          <div className="text-[#94a3b8] cursor-grab select-none">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="9" cy="5" r="1" fill="currentColor"/><circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="19" r="1" fill="currentColor"/>
                              <circle cx="15" cy="5" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="19" r="1" fill="currentColor"/>
                            </svg>
                          </div>

                          <span className="font-inter font-semibold text-[16px] text-[#1f1f1f]">
                            {item.name}
                          </span>

                          <span className="px-[10px] py-[3px] bg-[rgba(7,119,52,0.1)] text-[var(--brand)] rounded-[6px] font-inter font-semibold text-[11px] uppercase tracking-wider select-none">
                            ACTIVE
                          </span>
                        </div>

                        {/* Right actions: Edit + Delete */}
                        <div className="flex items-center gap-[12px]">
                          <button
                            onClick={() => handleStartEditCause(item.name)}
                            className="p-[8px] text-[#667085] hover:text-[var(--brand)] hover:bg-[#f6f6f6] rounded-[8px] transition-colors cursor-pointer"
                            title="Edit Cause"
                          >
                            <EditIcon size={18} />
                          </button>

                          <button
                            onClick={() => setDeletingCauseName(item.name)}
                            className="p-[8px] text-[#dc2626] hover:bg-[#fee2e2] rounded-[8px] transition-colors cursor-pointer"
                            title="Delete Cause"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                            </svg>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Bottom Save / Discard bar */}
            <div className="flex justify-end gap-[12px] pt-[8px] border-t border-[#f6f6f6]">
              <button
                onClick={() => fetchDonationCauses()}
                className="h-[44px] px-[24px] border border-[#e2e8f0] text-[#4b4b4b] rounded-[12px] font-inter font-medium text-[16px] hover:bg-[#f6f6f6] transition-colors cursor-pointer"
              >
                Discard
              </button>
              <button
                onClick={() => setToast({ message: 'Donation cause settings saved successfully', type: 'success' })}
                className="h-[44px] px-[24px] bg-[var(--brand)] text-white rounded-[12px] font-inter font-medium text-[16px] hover:bg-[#065d29] transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        )
      )}

      {/* Stripe key action confirmation modal */}

      {/* Delete Donation Cause Confirmation Modal (Image 5 Figma) */}
      {deletingCauseName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.5)] p-4">
          <div className="bg-white rounded-[24px] p-[24px] max-w-[440px] w-full flex flex-col gap-[20px] shadow-xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-[16px]">
              <div className="w-[48px] h-[48px] rounded-full bg-[#fef2f2] flex items-center justify-center shrink-0">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                </svg>
              </div>
              <div className="flex flex-col gap-[4px]">
                <h3 className="font-inter font-bold text-[20px] text-[#1f1f1f]">Delete Donation Cause</h3>
              </div>
            </div>
            <p className="font-inter text-[15px] text-[#666d80] leading-relaxed">
              Are you sure you want to delete <span className="font-semibold text-[#1f1f1f]">&apos;{deletingCauseName}&apos;</span>? This action cannot be undone and will remove the cause from the mobile application.
            </p>
            <div className="flex items-center justify-end gap-[12px] pt-[8px]">
              <button
                onClick={() => setDeletingCauseName(null)}
                disabled={deletingCause}
                className="h-[44px] px-[24px] border border-[#e2e8f0] text-[#4b4b4b] rounded-[12px] font-inter font-medium text-[16px] hover:bg-[#f6f6f6] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteCause}
                disabled={deletingCause}
                className="h-[44px] px-[24px] bg-[#dc2626] text-white rounded-[12px] font-inter font-medium text-[16px] hover:bg-[#b91c1c] transition-colors cursor-pointer disabled:opacity-50"
              >
                {deletingCause ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div />}>
      <SettingsPageContent />
    </Suspense>
  );
}
