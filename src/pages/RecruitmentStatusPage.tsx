import React, { useMemo, useState } from 'react';
import { Pencil, Search, ShieldAlert, Trash2, UserPlus } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { APPLICANT_STATUS_ORDER } from '../data/seedData';
import {
  APPLICANT_STATUS_LABELS,
  formatDateDisplay,
  pickLocalized,
} from '../i18n';
import { Applicant, ApplicantStatus } from '../types';

type SortMode = 'updated-desc' | 'updated-asc' | 'applied-desc' | 'applied-asc';

function getStatusClasses(status: ApplicantStatus): string {
  const map: Record<ApplicantStatus, string> = {
    'Application Received': 'bg-[#F3F4F6] text-[#374151]',
    'Under Review': 'bg-[#F3E8FF] text-[#581C87]',
    Shortlisted: 'bg-[#CCFBF1] text-[#134E4A]',
    'Interview Scheduled': 'bg-[#E0EEFF] text-[#00468B]',
    'Awaiting Job Confirmation': 'bg-[#FEF3C7] text-[#78350F]',
    'Confirmed Employment': 'bg-[#DCFCE7] text-[#14532D]',
    'Not Selected': 'bg-[#FEE2E2] text-[#7F1D1D]',
    Withdrawn: 'bg-[#F3F4F6] text-[#374151]',
  };
  return map[status];
}

export const RecruitmentStatusPage: React.FC = () => {
  const { lang, t, applicants, setApplicants, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApplicantStatus>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('updated-desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [position, setPosition] = useState('');
  const [status, setStatus] = useState<ApplicantStatus>('Application Received');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Applicant | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = applicants.filter((a) => {
      const nameEn = a.fullName.toLowerCase();
      const nameTh = (a.fullNameTh || '').toLowerCase();
      const nickEn = a.nickname.toLowerCase();
      const nickTh = (a.nicknameTh || '').toLowerCase();
      const posEn = a.position.toLowerCase();
      const posTh = (a.positionTh || '').toLowerCase();

      const matchQ =
        !q ||
        nameEn.includes(q) ||
        nameTh.includes(q) ||
        nickEn.includes(q) ||
        nickTh.includes(q) ||
        posEn.includes(q) ||
        posTh.includes(q);
      const matchS = statusFilter === 'ALL' || a.status === statusFilter;
      return matchQ && matchS;
    });

    list.sort((a, b) => {
      if (sortMode === 'updated-desc') return b.lastUpdated.localeCompare(a.lastUpdated);
      if (sortMode === 'updated-asc') return a.lastUpdated.localeCompare(b.lastUpdated);
      if (sortMode === 'applied-desc') return b.appliedDate.localeCompare(a.appliedDate);
      return a.appliedDate.localeCompare(b.appliedDate);
    });
    return list;
  }, [applicants, search, sortMode, statusFilter]);

  const openModal = (applicant?: Applicant) => {
    if (applicant) {
      setEditingId(applicant.id);
      setFullName(pickLocalized(lang, applicant.fullName, applicant.fullNameTh));
      setNickname(pickLocalized(lang, applicant.nickname, applicant.nicknameTh));
      setPosition(pickLocalized(lang, applicant.position, applicant.positionTh));
      setStatus(applicant.status);
      setPhone(applicant.phone);
      setEmail(applicant.email);
      setNotes(pickLocalized(lang, applicant.notes, applicant.notesTh, ''));
    } else {
      setEditingId(null);
      setFullName('');
      setNickname('');
      setPosition('');
      setStatus('Application Received');
      setPhone('');
      setEmail('');
      setNotes('');
    }
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);

    if (editingId !== null) {
      setApplicants((prev) =>
        prev.map((a) => {
          if (a.id !== editingId) return a;
          return {
            ...a,
            fullName: lang === 'en' ? fullName.trim() : a.fullName || fullName.trim(),
            fullNameTh: lang === 'th' ? fullName.trim() : a.fullNameTh || fullName.trim(),
            nickname: lang === 'en' ? nickname.trim() : a.nickname || nickname.trim(),
            nicknameTh: lang === 'th' ? nickname.trim() : a.nicknameTh || nickname.trim(),
            position: lang === 'en' ? position.trim() : a.position || position.trim(),
            positionTh: lang === 'th' ? position.trim() : a.positionTh || position.trim(),
            status,
            phone: phone.trim(),
            email: email.trim(),
            notes: lang === 'en' ? notes.trim() : a.notes || notes.trim(),
            notesTh: lang === 'th' ? notes.trim() : a.notesTh || notes.trim(),
            lastUpdated: today,
          };
        })
      );
      showToast(
        lang === 'th' ? 'อัปเดตข้อมูลผู้สมัครเรียบร้อยแล้ว' : 'Applicant record updated.'
      );
    } else {
      const nextId = applicants.length ? Math.max(...applicants.map((x) => x.id)) + 1 : 1;
      const created: Applicant = {
        id: nextId,
        fullName: fullName.trim(),
        fullNameTh: fullName.trim(),
        nickname: nickname.trim(),
        nicknameTh: nickname.trim(),
        position: position.trim(),
        positionTh: position.trim(),
        status,
        phone: phone.trim(),
        email: email.trim(),
        notes: notes.trim(),
        notesTh: notes.trim(),
        appliedDate: today,
        lastUpdated: today,
      };
      setApplicants((prev) => [created, ...prev]);
      showToast(lang === 'th' ? 'เพิ่มผู้สมัครใหม่เรียบร้อยแล้ว' : 'New applicant added.');
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setApplicants((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    showToast(lang === 'th' ? 'ลบข้อมูลผู้สมัครแล้ว' : 'Applicant record deleted.');
    setDeleteTarget(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#C3CBD6]">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[13px] font-medium text-[#9E005D] uppercase tracking-wider">
            {t.recKicker}
          </p>
          <h1 className="font-headline text-[28px] md:text-[36px] leading-[1.2] text-[#161B22]">
            {t.recTitle}
          </h1>
          <p className="font-body text-sm text-[#424B57]">{t.recSub}</p>
        </div>
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#00468B] text-white font-label text-sm font-medium hover:bg-[#00356B] transition-colors duration-150 whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{t.recAddBtn}</span>
          </button>
        </div>
      </header>

      {/* Privacy Notice */}
      <div
        role="note"
        className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#EFF3F8] border border-[#C3CBD6]"
      >
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-4 h-4 text-[#00468B] shrink-0" aria-hidden="true" />
          <p className="font-body text-xs text-[#424B57]">{t.recPrivacy}</p>
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <section
        aria-label={lang === 'th' ? 'ค้นหาและกรองผู้สมัคร' : 'Filter and search applicants'}
        className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white border border-[#C3CBD6] rounded-xl p-4"
      >
        <div className="md:col-span-5 relative">
          <label htmlFor="search-input" className="sr-only">
            {t.recSearchPlaceholder}
          </label>
          <Search
            className="w-4 h-4 text-[#424B57] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.recSearchPlaceholder}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
          />
        </div>
        <div className="md:col-span-4">
          <label htmlFor="status-filter" className="sr-only">
            {t.recAllStatuses}
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ApplicantStatus)}
            className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
          >
            <option value="ALL">{t.recAllStatuses}</option>
            {APPLICANT_STATUS_ORDER.map((st) => (
              <option key={st} value={st}>
                {APPLICANT_STATUS_LABELS[st][lang]}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label htmlFor="sort-select" className="sr-only">
            Sort records
          </label>
          <select
            id="sort-select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
          >
            <option value="updated-desc">{t.recSortUpdatedDesc}</option>
            <option value="updated-asc">{t.recSortUpdatedAsc}</option>
            <option value="applied-desc">{t.recSortAppliedDesc}</option>
            <option value="applied-asc">{t.recSortAppliedAsc}</option>
          </select>
        </div>
      </section>

      {/* Recruitment Table */}
      <section
        aria-label={lang === 'th' ? 'ตารางสถานะผู้สมัครงาน' : 'Applicants table'}
        className="bg-white border border-[#C3CBD6] rounded-xl overflow-hidden"
      >
        {filtered.length === 0 ? (
          <div className="py-12 px-6 text-center flex flex-col items-center gap-3">
            <p className="font-title font-semibold text-base text-[#161B22]">
              {t.recEmptyTitle}
            </p>
            <p className="font-body text-xs text-[#424B57]">{t.recEmptySub}</p>
            {(search || statusFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                }}
                className="px-4 py-2 rounded-lg border border-[#C3CBD6] bg-[#EFF3F8] font-label text-xs font-medium text-[#00468B] hover:bg-[#E8EDF4]"
              >
                {t.libReset}
              </button>
            )}
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1060px]">
              <thead className="bg-[#EFF3F8] border-b border-[#C3CBD6]">
                <tr>
                  <th scope="col" className="px-4 py-3 text-[#424B57] w-12">
                    <span className="font-label text-xs font-medium">{t.recColNo}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColName}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColNick}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColPos}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColStatus}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColPhone}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColEmail}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColNotes}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColUpdated}</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-right text-[#424B57]">
                    <span className="font-label text-xs font-medium">{t.recColActions}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C3CBD6]">
                {filtered.map((a, idx) => (
                  <tr
                    key={a.id}
                    className="hover:bg-[#EFF3F8] transition-colors duration-150"
                  >
                    <td className="px-4 py-3.5 tabular-nums">
                      <span className="font-mono text-[13px] text-[#424B57]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-body text-sm font-medium text-[#161B22]">
                        {pickLocalized(lang, a.fullName, a.fullNameTh)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-body text-sm text-[#424B57]">
                        {pickLocalized(lang, a.nickname, a.nicknameTh)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-body text-sm text-[#161B22]">
                        {pickLocalized(lang, a.position, a.positionTh)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-[11px] font-medium whitespace-nowrap ${getStatusClasses(
                          a.status
                        )}`}
                      >
                        {APPLICANT_STATUS_LABELS[a.status][lang]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      <span className="font-mono text-[13px] text-[#424B57] whitespace-nowrap">
                        {a.phone}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-body text-xs text-[#424B57]">{a.email}</span>
                    </td>
                    <td className="px-4 py-3.5 max-w-[220px]">
                      <span className="font-body text-xs text-[#424B57]">
                        {pickLocalized(lang, a.notes, a.notesTh, '—')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      <span className="font-mono text-[13px] text-[#424B57] whitespace-nowrap">
                        {formatDateDisplay(a.lastUpdated, lang)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openModal(a)}
                        aria-label={`${t.edit} ${pickLocalized(lang, a.fullName, a.fullNameTh)}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-[#00468B] hover:bg-[#E8EDF4] transition-colors"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(a)}
                        aria-label={`${t.delete} ${pickLocalized(lang, a.fullName, a.fullNameTh)}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-[#BA1A1A] hover:bg-[#FFDAD6] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add / Edit Applicant Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId !== null ? t.recModalEdit : t.recModalAdd}
        subtitle={t.recModalHint}
      >
        <form onSubmit={handleSave}>
          <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="field-fullname"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {t.recColName} *
              </label>
              <input
                id="field-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={lang === 'th' ? 'เช่น นาย ณัฐวัฒน์ ชัยพร' : 'e.g. Nattawat Chaiyaporn'}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="field-nickname"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {t.recColNick} *
              </label>
              <input
                id="field-nickname"
                type="text"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={lang === 'th' ? 'เช่น อเล็กซ์' : 'e.g. Alex'}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="field-position"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {t.recColPos} *
              </label>
              <input
                id="field-position"
                type="text"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder={lang === 'th' ? 'เช่น นักวิเคราะห์การเงิน' : 'e.g. Finance Analyst'}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="field-status"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {t.recColStatus} *
              </label>
              <select
                id="field-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicantStatus)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
              >
                {APPLICANT_STATUS_ORDER.map((st) => (
                  <option key={st} value={st}>
                    {APPLICANT_STATUS_LABELS[st][lang]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="field-phone"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {t.recColPhone} *
              </label>
              <input
                id="field-phone"
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081-234-5678"
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="field-email"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {t.recColEmail} *
              </label>
              <input
                id="field-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="applicant@example.org"
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="field-notes"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {t.recColNotes}
              </label>
              <textarea
                id="field-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  lang === 'th'
                    ? 'บันทึกการนัดหมายหรือข้อมูลที่ต้องติดตาม...'
                    : 'Coordination notes, interview availability, or follow-up reminders...'
                }
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm focus:border-[#00468B] focus:outline-none focus:ring-1 focus:ring-[#00468B]"
              />
            </div>
          </div>

          <footer className="flex items-center justify-end gap-3 px-6 py-4 bg-[#EFF3F8] border-t border-[#C3CBD6]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-white border border-[#C3CBD6] text-sm font-label font-medium text-[#161B22] hover:bg-[#E8EDF4]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#00468B] text-white text-sm font-label font-medium hover:bg-[#00356B]"
            >
              {t.recSaveBtn}
            </button>
          </footer>
        </form>
      </Modal>

      {/* Delete Confirmation Alert Dialog */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title={t.recDeleteTitle}
        maxWidthClass="max-w-md"
        role="alertdialog"
      >
        <div className="px-6 py-5">
          <p className="font-body text-sm text-[#424B57]">
            {deleteTarget
              ? lang === 'th'
                ? `คุณแน่ใจหรือไม่ว่าต้องการลบรายชื่อ "${pickLocalized(
                    lang,
                    deleteTarget.fullName,
                    deleteTarget.fullNameTh
                  )}" ออกจากตารางติดตามผู้สมัคร?`
                : `Are you sure you want to permanently remove "${deleteTarget.fullName}" from the recruitment tracker?`
              : ''}
          </p>
        </div>
        <footer className="flex items-center justify-end gap-3 px-6 py-4 bg-[#EFF3F8] border-t border-[#C3CBD6]">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="px-4 py-2 rounded-lg bg-white border border-[#C3CBD6] text-sm font-label font-medium text-[#161B22] hover:bg-[#E8EDF4]"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="px-4 py-2 rounded-lg bg-[#BA1A1A] text-white text-sm font-label font-medium hover:opacity-90"
          >
            {t.recDeleteConfirm}
          </button>
        </footer>
      </Modal>
    </div>
  );
};
