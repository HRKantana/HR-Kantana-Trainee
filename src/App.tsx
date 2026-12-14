/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { CompanyHandbookPage } from './pages/CompanyHandbookPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentChecklistPage } from './pages/DocumentChecklistPage';
import { DocumentLibraryPage } from './pages/DocumentLibraryPage';
import { RecruitmentStatusPage } from './pages/RecruitmentStatusPage';
import { TodoHandoverPage } from './pages/TodoHandoverPage';

const WorkspaceContent: React.FC = () => {
  const { page } = useApp();

  return (
    <AppShell>
      {page === 'dashboard' && <DashboardPage />}
      {page === 'handbook' && <CompanyHandbookPage />}
      {page === 'recruitment' && <RecruitmentStatusPage />}
      {page === 'documents' && <DocumentChecklistPage />}
      {page === 'library' && <DocumentLibraryPage />}
      {page === 'handover' && <TodoHandoverPage />}
    </AppShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <WorkspaceContent />
    </AppProvider>
  );
}
