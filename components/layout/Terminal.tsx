'use client';

import { Contact, Experience, Intro, Projects, Skills } from '@/components/sections';
import { useTerminalEffects } from '@/hooks/useTerminalEffects';
import { SHELL } from '@/lib/config';
import { portfolio } from '@/lib/data';
import { byCategory, openUrl } from '@/lib/helpers';
import { comboLabel, getStrings, type Combo } from '@/lib/i18n';
import { splitCombo } from '@/lib/modes';
import { CMD, EXPAND_DELAY, setScrollEl, setSectionEl, useTerminal } from '@/store/terminal';
import { useEffect, useMemo, useState } from 'react';
import { BootLoader } from './BootLoader';
import { BootUnloader } from './BootUnloader';
import { CommandLine } from './CommandLine';
import { MatrixOverlay } from './MatrixOverlay';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { TabBar } from './TabBar';
import { CloseConfirm, CommandPalette, HelpOverlay, ProfilePicker, ProjectModal } from './windows';

export const Terminal = () => {
  useTerminalEffects();
  const t = useTerminal();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const human = t.mode === 'human';
  const s = useMemo(() => getStrings(t.mode, t.lang), [t.mode, t.lang]);
  const activeCombo = `${t.mode}-${t.lang}` as Combo;
  const heroDone = human || t.typedN >= CMD.length;

  const visible = useMemo(() => byCategory(t.cat), [t.cat]);
  const modalP = t.expandedId !== null ? (portfolio.find((p) => p.id === t.expandedId) ?? null) : null;

  useEffect(() => {
    const name = s.navNames[t.active];
    const uk = t.lang === 'uk';
    let title: string;
    if (t.phase === 'boot') title = uk ? 'завантаження… | portfolio' : 'booting… | portfolio';
    else if (t.phase === 'unload') title = uk ? 'закриття сесії… | portfolio' : 'closing session… | portfolio';
    else if (t.picker) title = uk ? 'вибір профілю | portfolio' : 'select profile | portfolio';
    else title = human ? `portfolio | ${name}` : `~/${name} | ${SHELL}`;
    document.title = title;
  }, [t.phase, t.picker, t.active, t.lang, human, s]);

  const overlayActive = t.paletteOpen || t.helpOpen || t.picker || t.closeConfirm || t.expandedId !== null;
  useEffect(() => {
    document.body.style.overflow = overlayActive ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [overlayActive]);

  if (t.picker) return <ProfilePicker lang={t.lang} onPick={(m, l) => t.setCombo(m, l, true)} />;
  if (t.phase === 'unload') return <BootUnloader onDone={t.unloadDone} />;
  if (t.phase === 'boot') return <BootLoader onDone={t.bootDone} />;

  const scrollLocked = !human && t.typedN < CMD.length;

  return (
    <div className={`fixed inset-0 overflow-hidden bg-bg font-mono ${t.crtOn ? 'crt' : ''}`}>
      <TabBar
        tabsOpen={t.tabsOpen}
        activeCombo={activeCombo}
        onSelect={(c) => t.setCombo(...splitCombo(c))}
        onConfirmClose={t.closeTab}
        onActivateNeighbor={t.activateNeighbor}
        onRemove={t.removeTab}
        onDragStart={t.startDrag}
        onDragOver={t.dragOver}
        onDragEnd={t.endDrag}
        plusOpen={t.plusOpen}
        setPlusOpen={t.setPlusOpen}
        plusItems={t.unopenedCombos()}
        onNewTab={t.openNewTab}
        onOpenCombo={(c) => t.setCombo(...splitCombo(c))}
        labelFor={(c) => comboLabel(c, false)}
        shortLabelFor={(c) => comboLabel(c, true)}
        onOpenPalette={t.openPalette}
      />

      <Sidebar navRoot={s.navRoot} names={s.navNames} active={t.active} open={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} onNav={t.goTo} />

      <div className="fixed inset-x-0 top-9.5 z-[90] flex gap-1 overflow-x-auto border-b border-line-1 bg-bg px-3 py-1.5 md:hidden">
        {s.navNames.map((n, i) => (
          <button
            key={n}
            onClick={() => t.goTo(i)}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-btn border-none bg-transparent px-2 py-1 font-mono text-[12px]"
            style={{ color: t.active === i ? 'var(--color-orange)' : 'var(--color-fg-4)' }}
          >
            {n}
          </button>
        ))}
      </div>

      {t.helpOpen && <HelpOverlay onClose={t.closeHelp} />}

      {t.paletteOpen && <CommandPalette />}

      {t.closeConfirm && <CloseConfirm onConfirm={t.confirmClose} onCancel={t.cancelClose} />}

      {modalP && <ProjectModal project={modalP} closing={t.closingM} onClose={t.closeModal} />}

      <StatusBar
        activeIdx={t.active}
        activeName={s.navNames[t.active]}
        viewValue={s.viewValue(t.viewHover)}
        viewHover={t.viewHover}
        onViewEnter={() => t.setViewHover(true)}
        onViewLeave={() => t.setViewHover(false)}
        onViewClick={() => t.setCombo(human ? 'dev' : 'human', t.lang)}
        langValue={s.langValue(t.langHover)}
        langHover={t.langHover}
        onLangEnter={() => t.setLangHover(true)}
        onLangLeave={() => t.setLangHover(false)}
        onLangClick={() => t.setCombo(t.mode, t.lang === 'uk' ? 'en' : 'uk')}
        themeValue={s.themeValue(t.theme, t.themeHover)}
        themeHover={t.themeHover}
        onThemeEnter={() => t.setThemeHover(true)}
        onThemeLeave={() => t.setThemeHover(false)}
        onThemeClick={t.toggleTheme}
      />

      <main
        ref={setScrollEl}
        className={`fixed inset-x-0 top-19 transition-[left] duration-200 ease-out md:top-9.5 ${sidebarOpen ? 'md:left-55' : 'md:left-0'} ${scrollLocked ? 'overflow-hidden' : 'overflow-x-hidden overflow-y-auto'}`}
        style={{ bottom: human ? 26 : 52 }}
      >
        <Intro
          ref={(el) => setSectionEl(0, el)}
          typedCmd={CMD.slice(0, t.typedN)}
          ghostCmd={heroDone ? '' : CMD.slice(t.typedN)}
          heroDone={heroDone}
          onWork={() => t.goTo(3)}
          onContact={() => t.goTo(4)}
        />
        <Experience ref={(el) => setSectionEl(1, el)} />
        <Skills ref={(el) => setSectionEl(2, el)} />
        <Projects
          ref={(el) => setSectionEl(3, el)}
          projects={visible}
          totalCount={portfolio.length}
          cat={t.cat}
          onCat={t.setCat}
          hoverId={t.hoverId}
          expandedId={t.expandedId}
          onEnter={t.cardEnter}
          onLeave={t.cardLeave}
          onClick={t.cardClick}
          dashSec={`${EXPAND_DELAY}s`}
          searchOpen={t.searchOpen}
          onCloseSearch={t.closeSearch}
        />
        <Contact ref={(el) => setSectionEl(4, el)} closed={!human && t.contactClosed} onCopyEmail={() => t.showToast('copied to clipboard')} />
      </main>

      {t.toast && (
        <div
          className="fixed bottom-15 left-1/2 z-[650] -translate-x-1/2 rounded-btn border border-line-5 bg-panel-6 px-4 py-2 font-mono text-[12px] text-green shadow-[0_10px_30px_rgba(0,0,0,.6)]"
          style={{ animation: 'fadeUp .2s ease-out' }}
        >
          ✓ {t.toast}
        </div>
      )}

      <CommandLine
        hidden={human}
        open={t.cmdOpen}
        onOpen={t.openCmd}
        onClose={t.closeCmd}
        actions={{
          goTo: t.goTo,
          goToPrev: t.goToPrev,
          openProject: t.openProject,
          openUrl,
          openHelp: t.openHelp,
          exitSession: t.confirmClose,
          setContactClosed: t.setContactClosed,
          requestClose: t.requestClose,
          checkout: t.checkout,
          theme: t.theme,
          setTheme: t.setTheme,
          accent: t.accent,
          setAccent: t.setAccent,
          lang: t.lang,
        }}
      />

      <div
        className="crt-overlay"
        aria-hidden
        style={{
          opacity: t.crtOn ? 1 : 0,
          transform: t.crtOn ? 'translate3d(0,0,0)' : 'translate3d(0,-24px,0)',
          transition: 'opacity .45s ease, transform .45s ease',
        }}
      />
      {t.matrixOn && <MatrixOverlay onExit={() => t.setMatrix(false)} />}
    </div>
  );
};
