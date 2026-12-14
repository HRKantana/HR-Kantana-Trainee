import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { TASK_PRIORITY_ORDER, TASK_STATUS_ORDER } from '../data/seedData';
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  formatDateDisplay,
  pickLocalized,
} from '../i18n';
import {
  HandoverRecord,
  TaskPriority,
  TaskStatus,
  TodoTask,
} from '../types';

type ActiveTab = 'todo' | 'handover';
type HandoverFilter = 'ALL' | 'UNFINISHED' | 'COMPLETED';

function getStatusBadgeClass(status: TaskStatus): string {
  const map: Record<TaskStatus, string> = {
    Completed: 'bg-[#DCFCE7] text-[#14532D]',
    'In Progress': 'bg-[#E0EEFF] text-[#00468B]',
    Pending: 'bg-[#FEF3C7] text-[#78350F]',
    Overdue: 'bg-[#FEE2E2] text-[#7F1D1D]',
    'Not Started': 'bg-[#F3F4F6] text-[#374151]',
  };
  return map[status];
}

function getPriorityBadgeClass(priority: TaskPriority): string {
  const map: Record<TaskPriority, string> = {
    High: 'bg-[#FEE2E2] text-[#7F1D1D]',
    Medium: 'bg-[#FEF3C7] text-[#78350F]',
    Low: 'bg-[#F3F4F6] text-[#374151]',
  };
  return map[priority];
}

const HANDOVER_STATUS_ORDER: HandoverRecord['status'][] = [
  'In Progress',
  'Pending',
  'Overdue',
  'Completed',
];

export const TodoHandoverPage: React.FC = () => {
  const { lang, t, todos, setTodos, handovers, setHandovers, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<ActiveTab>('todo');
  const [todoStatusFilter, setTodoStatusFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [todoPriorityFilter, setTodoPriorityFilter] = useState<'ALL' | TaskPriority>('ALL');

  const [hoSearch, setHoSearch] = useState('');
  const [hoFilter, setHoFilter] = useState<HandoverFilter>('ALL');

  // Task Modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskOwner, setTaskOwner] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('High');
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('Not Started');
  const [taskNotes, setTaskNotes] = useState('');

  // Handover Modal state
  const [hoModalOpen, setHoModalOpen] = useState(false);
  const [editingHoId, setEditingHoId] = useState<number | null>(null);
  const [hoName, setHoName] = useState('');
  const [hoDesc, setHoDesc] = useState('');
  const [hoPrev, setHoPrev] = useState('');
  const [hoNext, setHoNext] = useState('');
  const [hoStatus, setHoStatus] = useState<HandoverRecord['status']>('In Progress');
  const [hoDeadline, setHoDeadline] = useState('');
  const [hoDone, setHoDone] = useState('');
  const [hoPending, setHoPending] = useState('');
  const [hoSteps, setHoSteps] = useState('');
  const [hoDocs, setHoDocs] = useState('');
  const [hoDate, setHoDate] = useState('');
  const [hoNotes, setHoNotes] = useState('');

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<
    { kind: 'task'; item: TodoTask } | { kind: 'handover'; item: HandoverRecord } | null
  >(null);

  const summary = useMemo(() => {
    const allStatuses: TaskStatus[] = [
      ...todos.map((x) => x.status),
      ...handovers.map((x) => x.status),
    ];
    return {
      total: allStatuses.length,
      completed: allStatuses.filter((s) => s === 'Completed').length,
      inProgress: allStatuses.filter((s) => s === 'In Progress').length,
      pending: allStatuses.filter((s) => s === 'Pending' || s === 'Not Started').length,
      overdue: allStatuses.filter((s) => s === 'Overdue').length,
    };
  }, [todos, handovers]);

  const filteredTodos = useMemo(() => {
    return todos.filter((item) => {
      const matchS = todoStatusFilter === 'ALL' || item.status === todoStatusFilter;
      const matchP = todoPriorityFilter === 'ALL' || item.priority === todoPriorityFilter;
      return matchS && matchP;
    });
  }, [todos, todoPriorityFilter, todoStatusFilter]);

  const filteredHandovers = useMemo(() => {
    const q = hoSearch.trim().toLowerCase();
    return handovers.filter((h) => {
      const matchQ =
        !q ||
        h.name.toLowerCase().includes(q) ||
        (h.nameTh || '').toLowerCase().includes(q) ||
        h.prev.toLowerCase().includes(q) ||
        (h.prevTh || '').toLowerCase().includes(q) ||
        h.next.toLowerCase().includes(q) ||
        (h.nextTh || '').toLowerCase().includes(q);
      const matchF =
        hoFilter === 'ALL' ||
        (hoFilter === 'UNFINISHED' ? h.status !== 'Completed' : h.status === 'Completed');
      return matchQ && matchF;
    });
  }, [handovers, hoFilter, hoSearch]);

  const openTaskModal = (task?: TodoTask) => {
    if (task) {
      setEditingTaskId(task.id);
      setTaskTitle(pickLocalized(lang, task.title, task.titleTh, ''));
      setTaskDesc(pickLocalized(lang, task.desc, task.descTh, ''));
      setTaskOwner(pickLocalized(lang, task.owner, task.ownerTh, ''));
      setTaskDeadline(task.deadline);
      setTaskPriority(task.priority);
      setTaskStatus(task.status);
      setTaskNotes(pickLocalized(lang, task.notes, task.notesTh, ''));
    } else {
      setEditingTaskId(null);
      setTaskTitle('');
      setTaskDesc('');
      setTaskOwner(lang === 'th' ? 'พิมพ์พลอย ส.' : 'Pimploy S.');
      setTaskDeadline(new Date().toISOString().slice(0, 10));
      setTaskPriority('High');
      setTaskStatus('Not Started');
      setTaskNotes('');
    }
    setTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskDesc.trim() || !taskOwner.trim() || !taskDeadline) return;

    if (editingTaskId !== null) {
      setTodos((prev) =>
        prev.map((item) => {
          if (item.id !== editingTaskId) return item;
          return {
            ...item,
            title: lang === 'en' ? taskTitle.trim() : item.title || taskTitle.trim(),
            titleTh: lang === 'th' ? taskTitle.trim() : item.titleTh || taskTitle.trim(),
            desc: lang === 'en' ? taskDesc.trim() : item.desc || taskDesc.trim(),
            descTh: lang === 'th' ? taskDesc.trim() : item.descTh || taskDesc.trim(),
            owner: lang === 'en' ? taskOwner.trim() : item.owner || taskOwner.trim(),
            ownerTh: lang === 'th' ? taskOwner.trim() : item.ownerTh || taskOwner.trim(),
            deadline: taskDeadline,
            priority: taskPriority,
            status: taskStatus,
            notes: lang === 'en' ? taskNotes.trim() : item.notes || taskNotes.trim(),
            notesTh: lang === 'th' ? taskNotes.trim() : item.notesTh || taskNotes.trim(),
          };
        })
      );
      showToast(lang === 'th' ? 'อัปเดตรายการงานเรียบร้อยแล้ว' : 'Task updated.');
    } else {
      const nextId = todos.length ? Math.max(...todos.map((x) => x.id)) + 1 : 1;
      const created: TodoTask = {
        id: nextId,
        title: taskTitle.trim(),
        titleTh: taskTitle.trim(),
        desc: taskDesc.trim(),
        descTh: taskDesc.trim(),
        owner: taskOwner.trim(),
        ownerTh: taskOwner.trim(),
        deadline: taskDeadline,
        priority: taskPriority,
        status: taskStatus,
        notes: taskNotes.trim(),
        notesTh: taskNotes.trim(),
      };
      setTodos((prev) => [created, ...prev]);
      showToast(lang === 'th' ? 'เพิ่มงานใหม่เรียบร้อยแล้ว' : 'New task created.');
    }
    setActiveTab('todo');
    setTaskModalOpen(false);
  };

  const toggleTodoComplete = (id: number) => {
    setTodos((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus: TaskStatus = item.status === 'Completed' ? 'In Progress' : 'Completed';
        showToast(
          lang === 'th'
            ? `เปลี่ยนสถานะเป็น "${TASK_STATUS_LABELS[nextStatus].th}"`
            : `Task marked ${nextStatus}.`
        );
        return { ...item, status: nextStatus };
      })
    );
  };

  const updateTodoStatus = (id: number, nextStatus: TaskStatus) => {
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    showToast(lang === 'th' ? 'อัปเดตสถานะงานเรียบร้อยแล้ว' : 'Task status updated.');
  };

  const openHandoverModal = (record?: HandoverRecord) => {
    if (record) {
      setEditingHoId(record.id);
      setHoName(pickLocalized(lang, record.name, record.nameTh, ''));
      setHoDesc(pickLocalized(lang, record.desc, record.descTh, ''));
      setHoPrev(pickLocalized(lang, record.prev, record.prevTh, ''));
      setHoNext(pickLocalized(lang, record.next, record.nextTh, ''));
      setHoStatus(record.status);
      setHoDeadline(record.deadline);
      setHoDone(pickLocalized(lang, record.done, record.doneTh, ''));
      setHoPending(pickLocalized(lang, record.pending, record.pendingTh, ''));
      setHoSteps(pickLocalized(lang, record.steps, record.stepsTh, ''));
      setHoDocs(record.docs);
      setHoDate(record.handoverDate);
      setHoNotes(pickLocalized(lang, record.notes, record.notesTh, ''));
    } else {
      setEditingHoId(null);
      const today = new Date().toISOString().slice(0, 10);
      setHoName('');
      setHoDesc('');
      setHoPrev(lang === 'th' ? 'พิมพ์พลอย ส. (ฝึกงานปัจจุบัน)' : 'Pimploy S. (Outgoing Trainee)');
      setHoNext('');
      setHoStatus('In Progress');
      setHoDeadline(today);
      setHoDone('');
      setHoPending('');
      setHoSteps('');
      setHoDocs('');
      setHoDate(today);
      setHoNotes('');
    }
    setHoModalOpen(true);
  };

  const handleSaveHandover = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !hoName.trim() ||
      !hoDesc.trim() ||
      !hoPrev.trim() ||
      !hoNext.trim() ||
      !hoDeadline ||
      !hoDone.trim() ||
      !hoPending.trim() ||
      !hoSteps.trim() ||
      !hoDate
    ) {
      return;
    }

    if (editingHoId !== null) {
      setHandovers((prev) =>
        prev.map((item) => {
          if (item.id !== editingHoId) return item;
          return {
            ...item,
            name: lang === 'en' ? hoName.trim() : item.name || hoName.trim(),
            nameTh: lang === 'th' ? hoName.trim() : item.nameTh || hoName.trim(),
            desc: lang === 'en' ? hoDesc.trim() : item.desc || hoDesc.trim(),
            descTh: lang === 'th' ? hoDesc.trim() : item.descTh || hoDesc.trim(),
            prev: lang === 'en' ? hoPrev.trim() : item.prev || hoPrev.trim(),
            prevTh: lang === 'th' ? hoPrev.trim() : item.prevTh || hoPrev.trim(),
            next: lang === 'en' ? hoNext.trim() : item.next || hoNext.trim(),
            nextTh: lang === 'th' ? hoNext.trim() : item.nextTh || hoNext.trim(),
            status: hoStatus,
            deadline: hoDeadline,
            done: lang === 'en' ? hoDone.trim() : item.done || hoDone.trim(),
            doneTh: lang === 'th' ? hoDone.trim() : item.doneTh || hoDone.trim(),
            pending: lang === 'en' ? hoPending.trim() : item.pending || hoPending.trim(),
            pendingTh: lang === 'th' ? hoPending.trim() : item.pendingTh || hoPending.trim(),
            steps: lang === 'en' ? hoSteps.trim() : item.steps || hoSteps.trim(),
            stepsTh: lang === 'th' ? hoSteps.trim() : item.stepsTh || hoSteps.trim(),
            docs: hoDocs.trim(),
            handoverDate: hoDate,
            notes: lang === 'en' ? hoNotes.trim() : item.notes || hoNotes.trim(),
            notesTh: lang === 'th' ? hoNotes.trim() : item.notesTh || hoNotes.trim(),
          };
        })
      );
      showToast(lang === 'th' ? 'อัปเดตบันทึกส่งมอบงานเรียบร้อยแล้ว' : 'Handover record updated.');
    } else {
      const nextId = handovers.length ? Math.max(...handovers.map((x) => x.id)) + 1 : 1;
      const created: HandoverRecord = {
        id: nextId,
        name: hoName.trim(),
        nameTh: hoName.trim(),
        desc: hoDesc.trim(),
        descTh: hoDesc.trim(),
        prev: hoPrev.trim(),
        prevTh: hoPrev.trim(),
        next: hoNext.trim(),
        nextTh: hoNext.trim(),
        status: hoStatus,
        deadline: hoDeadline,
        done: hoDone.trim(),
        doneTh: hoDone.trim(),
        pending: hoPending.trim(),
        pendingTh: hoPending.trim(),
        steps: hoSteps.trim(),
        stepsTh: hoSteps.trim(),
        docs: hoDocs.trim(),
        handoverDate: hoDate,
        notes: hoNotes.trim(),
        notesTh: hoNotes.trim(),
      };
      setHandovers((prev) => [created, ...prev]);
      showToast(lang === 'th' ? 'บันทึกการส่งมอบงานใหม่เรียบร้อยแล้ว' : 'Handover record saved.');
    }
    setActiveTab('handover');
    setHoModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'task') {
      setTodos((prev) => prev.filter((x) => x.id !== deleteTarget.item.id));
      showToast(lang === 'th' ? 'ลบรายการงานเรียบร้อยแล้ว' : 'Task deleted.');
    } else {
      setHandovers((prev) => prev.filter((x) => x.id !== deleteTarget.item.id));
      showToast(lang === 'th' ? 'ลบบันทึกส่งมอบงานเรียบร้อยแล้ว' : 'Handover record deleted.');
    }
    setDeleteTarget(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#C3CBD6]">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[13px] font-medium text-[#9E005D] uppercase tracking-wider">
            {t.hoKicker}
          </p>
          <h1 className="font-headline text-[28px] md:text-[36px] leading-[1.2] text-[#161B22]">
            {t.hoTitle}
          </h1>
          <p className="font-body text-sm text-[#424B57]">{t.hoSub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => openTaskModal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-[#C3CBD6] text-[#161B22] font-label text-sm font-medium hover:bg-[#EFF3F8] transition-colors whitespace-nowrap"
          >
            <ListChecks className="w-4 h-4 text-[#00468B]" aria-hidden="true" />
            <span>{t.hoCreateTask}</span>
          </button>
          <button
            type="button"
            onClick={() => openHandoverModal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#00468B] text-white font-label text-sm font-medium hover:bg-[#00356B] transition-colors whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>{t.hoCreateHandover}</span>
          </button>
        </div>
      </header>

      {/* Handover Summary Dashboard (5 Metrics) */}
      <section
        aria-label={lang === 'th' ? 'สรุปสถานะงานและส่งมอบ' : 'Task and handover summary'}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 items-stretch"
      >
        <article className="bg-white border border-[#C3CBD6] rounded-xl p-4 flex flex-col justify-between gap-2">
          <span className="font-label text-xs font-medium text-[#424B57]">{t.hoStatTotal}</span>
          <p className="font-headline text-[28px] leading-9 text-[#161B22] tabular-nums">
            {summary.total}
          </p>
        </article>
        <article className="bg-white border border-[#C3CBD6] rounded-xl p-4 flex flex-col justify-between gap-2">
          <span className="font-label text-xs font-medium text-[#14532D]">{t.hoStatCompleted}</span>
          <p className="font-headline text-[28px] leading-9 text-[#14532D] tabular-nums">
            {summary.completed}
          </p>
        </article>
        <article className="bg-white border border-[#C3CBD6] rounded-xl p-4 flex flex-col justify-between gap-2">
          <span className="font-label text-xs font-medium text-[#00468B]">
            {t.hoStatInProgress}
          </span>
          <p className="font-headline text-[28px] leading-9 text-[#00468B] tabular-nums">
            {summary.inProgress}
          </p>
        </article>
        <article className="bg-white border border-[#C3CBD6] rounded-xl p-4 flex flex-col justify-between gap-2">
          <span className="font-label text-xs font-medium text-[#78350F]">{t.hoStatPending}</span>
          <p className="font-headline text-[28px] leading-9 text-[#78350F] tabular-nums">
            {summary.pending}
          </p>
        </article>
        <article className="bg-white border border-[#C3CBD6] rounded-xl p-4 flex flex-col justify-between gap-2 col-span-2 sm:col-span-1">
          <span className="font-label text-xs font-medium text-[#7F1D1D]">{t.hoStatOverdue}</span>
          <p className="font-headline text-[28px] leading-9 text-[#7F1D1D] tabular-nums">
            {summary.overdue}
          </p>
        </article>
      </section>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label={lang === 'th' ? 'มุมมองงานและส่งมอบงาน' : 'Task and Handover views'}
        className="flex flex-wrap items-center gap-2 border-b border-[#C3CBD6] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'todo'}
          onClick={() => setActiveTab('todo')}
          className={`px-4 py-2 rounded-lg font-label text-sm font-medium transition-colors ${
            activeTab === 'todo'
              ? 'bg-[#00468B] text-white'
              : 'bg-[#EFF3F8] text-[#424B57] hover:text-[#161B22]'
          }`}
        >
          {t.hoTabTodo}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'handover'}
          onClick={() => setActiveTab('handover')}
          className={`px-4 py-2 rounded-lg font-label text-sm font-medium transition-colors ${
            activeTab === 'handover'
              ? 'bg-[#00468B] text-white'
              : 'bg-[#EFF3F8] text-[#424B57] hover:text-[#161B22]'
          }`}
        >
          {t.hoTabHandover}
        </button>
      </div>

      {/* TAB 1: To-Do List */}
      {activeTab === 'todo' && (
        <section role="tabpanel" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#C3CBD6] rounded-xl p-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={todoStatusFilter}
                onChange={(e) => setTodoStatusFilter(e.target.value as 'ALL' | TaskStatus)}
                aria-label={lang === 'th' ? 'กรองตามสถานะงาน' : 'Filter tasks by status'}
                className="px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              >
                <option value="ALL">{t.hoAllStatuses}</option>
                {TASK_STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {TASK_STATUS_LABELS[s][lang]}
                  </option>
                ))}
              </select>

              <select
                value={todoPriorityFilter}
                onChange={(e) => setTodoPriorityFilter(e.target.value as 'ALL' | TaskPriority)}
                aria-label={lang === 'th' ? 'กรองตามความสำคัญ' : 'Filter tasks by priority'}
                className="px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              >
                <option value="ALL">{t.hoAllPriorities}</option>
                {TASK_PRIORITY_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {TASK_PRIORITY_LABELS[p][lang]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => openTaskModal()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EFF3F8] border border-[#C3CBD6] font-label text-xs font-medium text-[#00468B] hover:bg-[#DCE7F7] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.hoCreateTask}</span>
            </button>
          </div>

          {filteredTodos.length === 0 ? (
            <div className="bg-white border border-[#C3CBD6] rounded-xl py-10 px-4 text-center">
              <p className="font-body text-sm text-[#424B57]">
                {lang === 'th'
                  ? 'ไม่พบรายการงานที่ตรงกับตัวกรองที่เลือก'
                  : 'No tasks match the selected filters.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredTodos.map((item) => {
                const titleText = pickLocalized(lang, item.title, item.titleTh);
                const descText = pickLocalized(lang, item.desc, item.descTh);
                const ownerText = pickLocalized(lang, item.owner, item.ownerTh);
                const notesText = pickLocalized(lang, item.notes, item.notesTh, '');
                const isDone = item.status === 'Completed';

                return (
                  <article
                    key={item.id}
                    className="bg-white border border-[#C3CBD6] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleTodoComplete(item.id)}
                        aria-label={
                          lang === 'th'
                            ? `เปลี่ยนสถานะ ${titleText}`
                            : `Mark ${titleText} complete`
                        }
                        className="mt-1 w-5 h-5 rounded border-[#C3CBD6] text-[#00468B] focus:ring-[#00468B] shrink-0 cursor-pointer"
                      />
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={`font-title font-semibold text-base text-[#161B22] ${
                              isDone ? 'line-through opacity-65' : ''
                            }`}
                          >
                            {titleText}
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium whitespace-nowrap ${getPriorityBadgeClass(
                              item.priority
                            )}`}
                          >
                            {TASK_PRIORITY_LABELS[item.priority][lang]}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium whitespace-nowrap ${getStatusBadgeClass(
                              item.status
                            )}`}
                          >
                            {TASK_STATUS_LABELS[item.status][lang]}
                          </span>
                        </div>
                        <p className="font-body text-sm text-[#424B57]">{descText}</p>
                        <p className="font-body text-xs text-[#424B57]">
                          {lang === 'th' ? 'ผู้รับผิดชอบ: ' : 'Owner: '}
                          <strong className="text-[#161B22] font-medium">{ownerText}</strong>
                          {' · '}
                          {lang === 'th' ? 'กำหนดส่ง: ' : 'Deadline: '}
                          <span className="font-mono tabular-nums text-[#161B22]">
                            {formatDateDisplay(item.deadline, lang)}
                          </span>
                          {notesText ? ` · ${notesText}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <select
                        value={item.status}
                        onChange={(e) => updateTodoStatus(item.id, e.target.value as TaskStatus)}
                        aria-label={
                          lang === 'th'
                            ? `อัปเดตสถานะของ ${titleText}`
                            : `Update status for ${titleText}`
                        }
                        className="px-3 py-1.5 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-xs font-medium text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
                      >
                        {TASK_STATUS_ORDER.map((s) => (
                          <option key={s} value={s}>
                            {TASK_STATUS_LABELS[s][lang]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => openTaskModal(item)}
                        aria-label={`${t.edit} ${titleText}`}
                        className="p-2 rounded-lg border border-[#C3CBD6] text-[#424B57] hover:bg-[#EFF3F8] hover:text-[#00468B] transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ kind: 'task', item })}
                        aria-label={`${t.delete} ${titleText}`}
                        className="p-2 rounded-lg border border-[#C3CBD6] text-[#424B57] hover:bg-[#FEE2E2] hover:text-[#7F1D1D] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Task Handover System */}
      {activeTab === 'handover' && (
        <section role="tabpanel" className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white border border-[#C3CBD6] rounded-xl p-4">
            <div className="md:col-span-8 relative">
              <Search
                className="w-4 h-4 text-[#424B57] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={hoSearch}
                onChange={(e) => setHoSearch(e.target.value)}
                placeholder={t.hoSearchPlaceholder}
                aria-label={t.hoSearchPlaceholder}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={hoFilter}
                onChange={(e) => setHoFilter(e.target.value as HandoverFilter)}
                aria-label={lang === 'th' ? 'กรองรายการส่งมอบงาน' : 'Filter handover records'}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              >
                <option value="ALL">{t.hoFilterAll}</option>
                <option value="UNFINISHED">{t.hoFilterUnfinished}</option>
                <option value="COMPLETED">{t.hoFilterCompleted}</option>
              </select>
            </div>
          </div>

          {filteredHandovers.length === 0 ? (
            <div className="bg-white border border-[#C3CBD6] rounded-xl py-10 px-4 text-center">
              <p className="font-body text-sm text-[#424B57]">
                {lang === 'th'
                  ? 'ไม่พบรายการส่งมอบงานที่ตรงกับคำค้นหา'
                  : 'No handover records match your search.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredHandovers.map((h) => {
                const unfinished = h.status !== 'Completed';
                const nameText = pickLocalized(lang, h.name, h.nameTh);
                const descText = pickLocalized(lang, h.desc, h.descTh);
                const prevText = pickLocalized(lang, h.prev, h.prevTh);
                const nextText = pickLocalized(lang, h.next, h.nextTh);
                const doneText = pickLocalized(lang, h.done, h.doneTh);
                const pendingText = pickLocalized(lang, h.pending, h.pendingTh);
                const stepsText = pickLocalized(lang, h.steps, h.stepsTh);
                const notesText = pickLocalized(lang, h.notes, h.notesTh, '');

                return (
                  <article
                    key={h.id}
                    className={`bg-white border ${
                      unfinished ? 'border-[#9E005D]' : 'border-[#C3CBD6]'
                    } rounded-xl p-6 flex flex-col gap-4`}
                  >
                    <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[#C3CBD6]">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-title font-semibold text-lg text-[#161B22]">
                            {nameText}
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium whitespace-nowrap ${getStatusBadgeClass(
                              h.status
                            )}`}
                          >
                            {TASK_STATUS_LABELS[h.status][lang]}
                          </span>
                          {unfinished && (
                            <span className="px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium bg-[#FFE6F2] text-[#4D002B] whitespace-nowrap">
                              {t.hoUnfinishedBadge}
                            </span>
                          )}
                        </div>
                        <p className="font-body text-sm text-[#424B57]">{descText}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openHandoverModal(h)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C3CBD6] font-label text-xs font-medium text-[#00468B] hover:bg-[#EFF3F8] transition-colors whitespace-nowrap"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.hoEditHandover}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ kind: 'handover', item: h })}
                          aria-label={`${t.delete} ${nameText}`}
                          className="p-1.5 rounded-lg border border-[#C3CBD6] text-[#424B57] hover:bg-[#FEE2E2] hover:text-[#7F1D1D] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </header>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="font-label font-medium text-[#424B57] block mb-0.5">
                          {t.hoPrevOwner}
                        </span>
                        <span className="font-medium text-[#161B22]">{prevText}</span>
                      </div>
                      <div>
                        <span className="font-label font-medium text-[#424B57] block mb-0.5">
                          {t.hoNextOwner}
                        </span>
                        <span className="font-medium text-[#00468B]">{nextText}</span>
                      </div>
                      <div>
                        <span className="font-label font-medium text-[#424B57] block mb-0.5">
                          {t.hoDeadline}
                        </span>
                        <span className="font-mono text-[#161B22] tabular-nums">
                          {formatDateDisplay(h.deadline, lang)}
                        </span>
                      </div>
                      <div>
                        <span className="font-label font-medium text-[#424B57] block mb-0.5">
                          {t.hoDate}
                        </span>
                        <span className="font-mono text-[#161B22] tabular-nums">
                          {formatDateDisplay(h.handoverDate, lang)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg bg-[#EFF3F8] border border-[#C3CBD6] text-xs">
                      <div>
                        <span className="font-label font-semibold text-[#14532D] block mb-1">
                          {t.hoDoneAct}
                        </span>
                        <p className="text-[#424B57] leading-relaxed">{doneText}</p>
                      </div>
                      <div>
                        <span className="font-label font-semibold text-[#78350F] block mb-1">
                          {t.hoPendingAct}
                        </span>
                        <p className="text-[#424B57] leading-relaxed">{pendingText}</p>
                      </div>
                      <div className="md:col-span-2 pt-2 border-t border-[#C3CBD6]">
                        <span className="font-label font-semibold text-[#161B22] block mb-1">
                          {t.hoNextSteps}
                        </span>
                        <p className="text-[#161B22] leading-relaxed">{stepsText}</p>
                      </div>
                    </div>

                    <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#424B57]">
                      <span>
                        <strong className="text-[#161B22]">{t.hoRelatedDocs}</strong>{' '}
                        <span className="font-mono text-[#00468B]">{h.docs || '—'}</span>
                      </span>
                      <span>
                        <strong className="text-[#161B22]">{t.hoNotes}</strong>{' '}
                        {notesText || '—'}
                      </span>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Create / Edit Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={
          editingTaskId !== null
            ? lang === 'th'
              ? 'แก้ไขรายการงาน HR'
              : 'Edit HR Task'
            : lang === 'th'
            ? 'สร้างรายการงาน HR ใหม่'
            : 'Create HR Task'
        }
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveTask}>
          <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="t-title"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'ชื่องาน *' : 'Task Name *'}
              </label>
              <input
                id="t-title"
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="t-desc"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'รายละเอียดงาน *' : 'Description *'}
              </label>
              <textarea
                id="t-desc"
                rows={2}
                required
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="t-owner"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'ผู้รับผิดชอบ *' : 'Responsible Person *'}
              </label>
              <input
                id="t-owner"
                type="text"
                required
                value={taskOwner}
                onChange={(e) => setTaskOwner(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="t-deadline"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'กำหนดส่ง *' : 'Deadline *'}
              </label>
              <input
                id="t-deadline"
                type="date"
                required
                value={taskDeadline}
                onChange={(e) => setTaskDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="t-priority"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'ระดับความสำคัญ *' : 'Priority *'}
              </label>
              <select
                id="t-priority"
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              >
                {TASK_PRIORITY_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {TASK_PRIORITY_LABELS[p][lang]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="t-status"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'สถานะงาน *' : 'Status *'}
              </label>
              <select
                id="t-status"
                value={taskStatus}
                onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              >
                {TASK_STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {TASK_STATUS_LABELS[s][lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="t-notes"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'หมายเหตุ / คำแนะนำเพิ่มเติม' : 'Notes & Instructions'}
              </label>
              <input
                id="t-notes"
                type="text"
                value={taskNotes}
                onChange={(e) => setTaskNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>
          </div>

          <footer className="flex items-center justify-end gap-3 px-6 py-4 bg-[#EFF3F8] border-t border-[#C3CBD6]">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-white border border-[#C3CBD6] font-label text-sm font-medium text-[#161B22] hover:bg-[#E8EDF4]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#00468B] text-white font-label text-sm font-medium hover:bg-[#00356B]"
            >
              {lang === 'th' ? 'บันทึกงาน' : 'Save Task'}
            </button>
          </footer>
        </form>
      </Modal>

      {/* Create / Edit Handover Modal */}
      <Modal
        open={hoModalOpen}
        onClose={() => setHoModalOpen(false)}
        title={
          editingHoId !== null
            ? lang === 'th'
              ? 'แก้ไขบันทึกส่งมอบงาน'
              : 'Edit Handover Record'
            : lang === 'th'
            ? 'สร้างบันทึกส่งมอบงานใหม่'
            : 'Create Handover Record'
        }
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveHandover}>
          <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="ho-name"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'ชื่องาน / หัวข้อส่งมอบ *' : 'Task Name *'}
              </label>
              <input
                id="ho-name"
                type="text"
                required
                value={hoName}
                onChange={(e) => setHoName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="ho-desc"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'รายละเอียดขอบเขตงาน *' : 'Task Description *'}
              </label>
              <input
                id="ho-desc"
                type="text"
                required
                value={hoDesc}
                onChange={(e) => setHoDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="ho-prev"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'ผู้ส่งมอบงาน (คนเดิม) *' : 'Previous Responsible Person *'}
              </label>
              <input
                id="ho-prev"
                type="text"
                required
                value={hoPrev}
                onChange={(e) => setHoPrev(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="ho-next"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'ผู้รับมอบงาน (คนใหม่) *' : 'New Responsible Person *'}
              </label>
              <input
                id="ho-next"
                type="text"
                required
                value={hoNext}
                onChange={(e) => setHoNext(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="ho-status"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'สถานะงานปัจจุบัน *' : 'Current Task Status *'}
              </label>
              <select
                id="ho-status"
                value={hoStatus}
                onChange={(e) => setHoStatus(e.target.value as HandoverRecord['status'])}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              >
                {HANDOVER_STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {TASK_STATUS_LABELS[s][lang]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ho-deadline"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'กำหนดส่งงาน *' : 'Deadline *'}
              </label>
              <input
                id="ho-deadline"
                type="date"
                required
                value={hoDeadline}
                onChange={(e) => setHoDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="ho-done"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'สิ่งที่ทำไปแล้ว *' : 'Completed Activities *'}
              </label>
              <textarea
                id="ho-done"
                rows={2}
                required
                value={hoDone}
                onChange={(e) => setHoDone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="ho-pending"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'งานที่ยังค้างอยู่ *' : 'Pending Activities *'}
              </label>
              <textarea
                id="ho-pending"
                rows={2}
                required
                value={hoPending}
                onChange={(e) => setHoPending(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="ho-steps"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th'
                  ? 'ขั้นตอนถัดไปที่ต้องดำเนินการ *'
                  : 'Next Steps / Required Actions *'}
              </label>
              <input
                id="ho-steps"
                type="text"
                required
                value={hoSteps}
                onChange={(e) => setHoSteps(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="ho-docs"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'เอกสารอ้างอิงที่เกี่ยวข้อง' : 'Related Documents or References'}
              </label>
              <input
                id="ho-docs"
                type="text"
                value={hoDocs}
                onChange={(e) => setHoDocs(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div>
              <label
                htmlFor="ho-date"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'วันที่ส่งมอบ *' : 'Handover Date *'}
              </label>
              <input
                id="ho-date"
                type="date"
                required
                value={hoDate}
                onChange={(e) => setHoDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="ho-notes"
                className="block font-label text-xs font-medium text-[#161B22] mb-1"
              >
                {lang === 'th' ? 'หมายเหตุเพิ่มเติม' : 'Additional Notes'}
              </label>
              <input
                id="ho-notes"
                type="text"
                value={hoNotes}
                onChange={(e) => setHoNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C3CBD6] bg-[#F7F9FC] text-sm text-[#161B22] focus:outline-none focus:ring-2 focus:ring-[#00468B]"
              />
            </div>
          </div>

          <footer className="flex items-center justify-end gap-3 px-6 py-4 bg-[#EFF3F8] border-t border-[#C3CBD6]">
            <button
              type="button"
              onClick={() => setHoModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-white border border-[#C3CBD6] font-label text-sm font-medium text-[#161B22] hover:bg-[#E8EDF4]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#00468B] text-white font-label text-sm font-medium hover:bg-[#00356B]"
            >
              {lang === 'th' ? 'บันทึกการส่งมอบ' : 'Save Handover'}
            </button>
          </footer>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title={
          deleteTarget?.kind === 'task'
            ? lang === 'th'
              ? 'ยืนยันการลบรายการงาน?'
              : 'Delete HR task?'
            : lang === 'th'
            ? 'ยืนยันการลบบันทึกส่งมอบงาน?'
            : 'Delete handover record?'
        }
        role="alertdialog"
        maxWidthClass="max-w-md"
      >
        <div className="px-6 py-5 flex flex-col gap-3">
          <p className="font-body text-sm text-[#424B57]">
            {deleteTarget?.kind === 'task'
              ? pickLocalized(lang, deleteTarget.item.title, deleteTarget.item.titleTh)
              : deleteTarget?.kind === 'handover'
              ? pickLocalized(lang, deleteTarget.item.name, deleteTarget.item.nameTh)
              : ''}
          </p>
          <p className="font-body text-xs text-[#7F1D1D]">
            {lang === 'th'
              ? 'การลบข้อมูลนี้ไม่สามารถย้อนกลับได้'
              : 'This action cannot be undone.'}
          </p>
        </div>
        <footer className="flex items-center justify-end gap-3 px-6 py-4 bg-[#EFF3F8] border-t border-[#C3CBD6]">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="px-4 py-2 rounded-lg bg-white border border-[#C3CBD6] font-label text-sm font-medium text-[#161B22]"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="px-4 py-2 rounded-lg bg-[#BA1A1A] text-white font-label text-sm font-medium hover:bg-[#7F1D1D]"
          >
            {t.delete}
          </button>
        </footer>
      </Modal>
    </div>
  );
};
