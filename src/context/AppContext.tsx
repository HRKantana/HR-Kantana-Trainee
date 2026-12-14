import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  Applicant,
  ChecklistItem,
  HandoverRecord,
  Lang,
  PageId,
  ReferenceDocument,
  TodoTask,
  WorkflowKey,
  WorkflowStep,
} from '../types';
import {
  INITIAL_APPLICANTS,
  INITIAL_CHECKLIST_CATEGORIES,
  INITIAL_CHECKLIST_ITEMS,
  INITIAL_HANDOVERS,
  INITIAL_REFERENCES,
  INITIAL_TODOS,
  INITIAL_WORKFLOWS,
} from '../data/seedData';
import { UI_TEXT } from '../i18n';

const STORAGE_PREFIX = 'kantana_hr_workspace_v1_';

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveState<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (typeof UI_TEXT)['en'] | (typeof UI_TEXT)['th'];
  page: PageId;
  setPage: (page: PageId) => void;
  toast: string | null;
  showToast: (msg: string) => void;

  // Data state
  applicants: Applicant[];
  setApplicants: React.Dispatch<React.SetStateAction<Applicant[]>>;
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
  checklistItems: ChecklistItem[];
  setChecklistItems: React.Dispatch<React.SetStateAction<ChecklistItem[]>>;
  references: ReferenceDocument[];
  setReferences: React.Dispatch<React.SetStateAction<ReferenceDocument[]>>;
  workflows: Record<WorkflowKey, WorkflowStep[]>;
  setWorkflows: React.Dispatch<React.SetStateAction<Record<WorkflowKey, WorkflowStep[]>>>;
  todos: TodoTask[];
  setTodos: React.Dispatch<React.SetStateAction<TodoTask[]>>;
  handovers: HandoverRecord[];
  setHandovers: React.Dispatch<React.SetStateAction<HandoverRecord[]>>;
  orientationDone: number[];
  toggleOrientationStep: (step: number) => void;

  // Real file download helper
  downloadSampleFile: (filename: string, content: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('kantana_hr_lang');
      return saved === 'en' ? 'en' : 'th';
    } catch {
      return 'th';
    }
  });

  const [page, setPage] = useState<PageId>('dashboard');
  const [toast, setToast] = useState<string | null>(null);

  const [applicants, setApplicants] = useState<Applicant[]>(() =>
    loadState('applicants', INITIAL_APPLICANTS)
  );
  const [categories, setCategories] = useState<string[]>(() =>
    loadState('categories', INITIAL_CHECKLIST_CATEGORIES)
  );
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(() =>
    loadState('checklist', INITIAL_CHECKLIST_ITEMS)
  );
  const [references, setReferences] = useState<ReferenceDocument[]>(() =>
    loadState('references', INITIAL_REFERENCES)
  );
  const [workflows, setWorkflows] = useState<Record<WorkflowKey, WorkflowStep[]>>(() =>
    loadState('workflows', INITIAL_WORKFLOWS)
  );
  const [todos, setTodos] = useState<TodoTask[]>(() => loadState('todos', INITIAL_TODOS));
  const [handovers, setHandovers] = useState<HandoverRecord[]>(() =>
    loadState('handovers', INITIAL_HANDOVERS)
  );
  const [orientationDone, setOrientationDone] = useState<number[]>(() =>
    loadState('orientation', [])
  );

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem('kantana_hr_lang', next);
      document.documentElement.lang = next;
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => saveState('applicants', applicants), [applicants]);
  useEffect(() => saveState('categories', categories), [categories]);
  useEffect(() => saveState('checklist', checklistItems), [checklistItems]);
  useEffect(() => saveState('references', references), [references]);
  useEffect(() => saveState('workflows', workflows), [workflows]);
  useEffect(() => saveState('todos', todos), [todos]);
  useEffect(() => saveState('handovers', handovers), [handovers]);
  useEffect(() => saveState('orientation', orientationDone), [orientationDone]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const toggleOrientationStep = useCallback((step: number) => {
    setOrientationDone((prev) =>
      prev.includes(step) ? prev.filter((s) => s !== step) : [...prev, step]
    );
  }, []);

  const downloadSampleFile = useCallback(
    (filename: string, content: string) => {
      try {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename.replace(/\.(pdf|docx|xlsx)$/i, '.txt');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(
          lang === 'th'
            ? `ดาวน์โหลดตัวอย่าง "${filename}" เรียบร้อยแล้ว`
            : `Downloaded sample "${filename}".`
        );
      } catch {
        showToast(
          lang === 'th' ? `เตรียมไฟล์ ${filename} เรียบร้อยแล้ว` : `Prepared ${filename}.`
        );
      }
    },
    [lang, showToast]
  );

  const t = UI_TEXT[lang];

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        page,
        setPage,
        toast,
        showToast,
        applicants,
        setApplicants,
        categories,
        setCategories,
        checklistItems,
        setChecklistItems,
        references,
        setReferences,
        workflows,
        setWorkflows,
        todos,
        setTodos,
        handovers,
        setHandovers,
        orientationDone,
        toggleOrientationStep,
        downloadSampleFile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
