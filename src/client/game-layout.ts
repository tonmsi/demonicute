/** Arrange existing controls without changing commands, private data or event handlers. */
export function arrangeGameLayout(root: HTMLElement): void {
  const table = root.querySelector('.table-surface');
  if (!table) return;
  const navigation = document.createElement('nav'); navigation.className = 'table-jump'; navigation.setAttribute('aria-label', 'Zone del tavolo');
  navigation.innerHTML = '<button data-action="go-limbo">Limbo e Boss</button><button data-action="go-opponents">Altri Magisti</button>';
  const discard = table.querySelector<HTMLButtonElement>('.discard-button');
  if (discard) {
    const shortcut = discard.cloneNode(true) as HTMLButtonElement;
    shortcut.className = 'toolbar-discard';
    delete shortcut.dataset.moveZone;
    navigation.append(shortcut);
  }
  root.querySelector('.table-header')?.after(navigation);
  const self = table.querySelector('.self-station');
  const actions = root.querySelector('.sidebar > .action-panel');
  if (self && actions) {
    actions.classList.add('floating-controls'); table.closest('main')?.append(actions);
    const station = self.querySelector('.own-station');
    if (station) self.prepend(station);
  }
  const opponents = table.querySelector<HTMLElement>('.opponents');
  if (opponents) {
    const count = opponents.children.length;
    opponents.style.setProperty('--opponent-count', String(Math.max(count, 1)));
    opponents.setAttribute('role', 'region');
    opponents.setAttribute('aria-label', 'Altri Magisti al tavolo, scorri per vedere tutti i posti');
    opponents.setAttribute('tabindex', '0');
    const label = document.createElement('div'); label.className = 'opponents-label';
    label.textContent = `${count} ${self ? count === 1 ? 'avversario' : 'avversari' : 'Magisti'} al tavolo`;
    const hint = document.createElement('span'); hint.textContent = 'Scorri per vedere tutti →';
    label.append(hint); opponents.before(label);
  }
  const narrative = root.querySelector('.sidebar > .narrative');
  if (narrative) {
    const details = document.createElement('details'); details.className = 'narrative';
    details.dataset.challengeSection = 'event-detail';
    const summary = document.createElement('summary'); summary.textContent = 'Dettagli dell’ultima mossa';
    details.append(summary);
    const text = narrative.querySelector('.narrative-text'); if (text) details.append(text);
    narrative.replaceWith(details);
  }
  const sidebar = root.querySelector('.sidebar');
  const challenge = sidebar?.querySelector<HTMLElement>('.challenge-panel');
  const boss = table.querySelector('.boss-arena');
  const bossButton = challenge?.querySelector<HTMLButtonElement>('[data-challenge-action="challengeBoss"]');
  if (boss) {
    boss.querySelectorAll('.boss-source').forEach(note => { if (!note.previousElementSibling?.matches('.ale-boss-face')) note.remove(); });
    const controls = document.createElement('div'); controls.className = 'boss-challenge-control';
    const button = bossButton ?? document.createElement('button');
    if (!bossButton) { button.disabled = true; button.className = 'primary'; button.title = 'Disponibile nel tuo turno, con un’azione e senza altre scelte in sospeso.'; }
    button.textContent = 'Sfida il Boss · 1 azione'; controls.append(button); boss.append(controls);
  }
  const makeMenu = (panel: Element, title: string, key: string, required = false) => {
    let menu: HTMLDetailsElement;
    if (panel instanceof HTMLDetailsElement) menu = panel;
    else {
      menu = document.createElement('details');
      const summary = document.createElement('summary'); summary.textContent = title;
      menu.append(summary, panel);
    }
    menu.classList.add('toolbar-menu');
    menu.dataset.toolbarMenu = key; menu.dataset.challengeSection ??= `toolbar-${key}`;
    const inlineReaction = key === 'challenges' && panel.getAttribute('data-challenge-phase') === 'intervention' && !!panel.querySelector('[data-challenge-action="challengePass"]');
    if (key === 'challenges') menu.dataset.challengeSection = `toolbar-challenges-${panel.getAttribute('data-challenge-phase') ?? 'idle'}-${inlineReaction?'response':'waiting'}`;
    if (required && !inlineReaction && (key !== 'challenges' || panel.querySelector('[data-challenge-action]'))) menu.dataset.requiresResponse = 'true';
    if (key === 'narrative') menu.querySelector('summary')!.textContent = 'Dettagli della mossa';
    if (key === 'policy') menu.querySelector('summary')!.textContent = 'Regole';
    if (key === 'history') menu.querySelector('summary')!.textContent = 'Cronologia';
    const body = document.createElement('div'); body.className = 'toolbar-content';
    [...menu.children].filter(child => child.tagName !== 'SUMMARY').forEach(child => body.append(child));
    menu.append(body); navigation.append(menu);
  };
  if (sidebar) {
    for (const panel of [...sidebar.children]) {
      if (panel.matches('.effect-panel')) makeMenu(panel, 'Scelta da completare', 'effect', true);
      else if (panel.matches('.challenge-panel')) makeMenu(panel, panel.getAttribute('data-challenge-phase') !== 'idle' && !panel.matches('.base-challenges') ? 'Sfida in corso' : 'Duelli e sfide', 'challenges', !!panel.getAttribute('data-challenge-phase') && panel.getAttribute('data-challenge-phase') !== 'idle');
      else if (panel.matches('.narrative')) makeMenu(panel, 'Ultima mossa', 'narrative');
      else if (panel.matches('.challenge-policy')) makeMenu(panel, 'Regole', 'policy');
      else if (panel.matches('.history')) makeMenu(panel, 'Cronologia', 'history');
      else if (panel.matches('.last-challenge')) makeMenu(panel, 'Ultima sfida', 'last-challenge');
      else if (panel.matches('.action-panel')) { panel.classList.add('observer-controls'); table.append(panel); }
    }
    sidebar.remove();
  }
}

export function openRequiredGameMenu(root: HTMLElement): void {
  const required = root.querySelector<HTMLDetailsElement>('[data-toolbar-menu="effect"]')
    ?? root.querySelector<HTMLDetailsElement>('.toolbar-menu[data-requires-response]');
  if (required) {
    root.querySelectorAll<HTMLDetailsElement>('.toolbar-menu').forEach(menu => { menu.open = menu === required; });
  }
}

export function positionGameMenus(root: HTMLElement): void {
  root.querySelectorAll<HTMLDetailsElement>('.toolbar-menu[open]').forEach(menu => {
    const rect = menu.querySelector('summary')!.getBoundingClientRect();
    const width = Math.min(480, innerWidth - 24);
    menu.style.setProperty('--menu-top', `${Math.max(8, Math.min(rect.bottom + 8, innerHeight - 140))}px`);
    menu.style.setProperty('--menu-left', `${Math.max(12, Math.min(rect.left, innerWidth - width - 12))}px`);
  });
}
