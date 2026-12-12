/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { CVBuilder } from './components/CVBuilder';
import type { CVTemplateId } from './types/cv';
import {
  loadCVData,
  loadLastSaved,
  loadSelectedTemplate,
  saveSelectedTemplate,
} from './utils/storage';

export default function App() {
  const [activePage, setActivePage] = useState<'landing' | 'builder'>('landing');
  const [selectedTemplate, setSelectedTemplate] = useState<CVTemplateId>(() =>
    loadSelectedTemplate()
  );

  const handleOpenBuilder = (templateOverride?: CVTemplateId) => {
    if (templateOverride) {
      setSelectedTemplate(templateOverride);
      saveSelectedTemplate(templateOverride);
    }
    setActivePage('builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateLanding = (sectionId?: string) => {
    setActivePage('landing');
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033]">
      <Navbar
        activePage={activePage}
        onNavigateLanding={handleNavigateLanding}
        onOpenBuilder={() => handleOpenBuilder()}
      />

      {activePage === 'landing' ? (
        <LandingPage onStartBuilder={(tpl) => handleOpenBuilder(tpl)} />
      ) : (
        <CVBuilder
          initialData={loadCVData()}
          initialTemplate={selectedTemplate}
          initialLastSaved={loadLastSaved()}
          onBackHome={() => handleNavigateLanding('home')}
        />
      )}
    </div>
  );
}
