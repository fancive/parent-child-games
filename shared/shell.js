// shared/shell.js — unified parent-child navigation shell & global sound toggle
/* exported syncSoundButtons, initPcgShell */

const _PCG_ICON_SOUND_ON =
  '<svg class="pcg-sound-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M11 5L6 9H3v6h3l5 4V5z"/>' +
  '<path d="M15.5 8.5a5 5 0 0 1 0 7"/>' +
  '<path d="M18.5 5.5a9 9 0 0 1 0 13"/>' +
  '</svg>';

const _PCG_ICON_SOUND_OFF =
  '<svg class="pcg-sound-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M11 5L6 9H3v6h3l5 4V5z"/>' +
  '<line x1="22" y1="9" x2="16" y2="15"/>' +
  '<line x1="16" y1="9" x2="22" y2="15"/>' +
  '</svg>';

/**
 * Update a sound toggle button's label, icon, and ARIA state.
 * @param {HTMLElement} btn
 * @param {boolean} enabled
 */
function _pcgRenderSoundButton(btn, enabled) {
  btn.setAttribute('aria-pressed', String(enabled));
  btn.setAttribute('aria-label', enabled ? '关闭游戏声音' : '开启游戏声音');
  const label = enabled ? '声音开' : '声音关';
  if (btn.getAttribute('data-pcg-sound-style') === 'text') {
    btn.textContent = `♪ ${label}`;
    return;
  }
  btn.innerHTML = `${enabled ? _PCG_ICON_SOUND_ON : _PCG_ICON_SOUND_OFF}<span>${label}</span>`;
}

/**
 * Synchronize every [data-pcg-sound-toggle] button on the page with global sound state.
 * @param {boolean} [forcedState]
 */
function syncSoundButtons(forcedState) {
  const enabled =
    typeof forcedState === 'boolean'
      ? forcedState
      : typeof isSoundEnabled === 'function'
        ? isSoundEnabled()
        : true;
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const buttons = document.querySelectorAll('[data-pcg-sound-toggle]');
  buttons.forEach((btn) => _pcgRenderSoundButton(btn, enabled));
}

/**
 * Bind click & cross-tab sync listeners for all global sound toggle controls.
 */
function initPcgShell() {
  if (typeof document === 'undefined') return;

  syncSoundButtons();

  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-pcg-sound-toggle]').forEach((btn) => {
      if (btn.getAttribute('data-pcg-bound') === 'true') return;
      btn.setAttribute('data-pcg-bound', 'true');
      btn.addEventListener('click', () => {
        const next = typeof toggleSound === 'function' ? toggleSound() : true;
        syncSoundButtons(next);
        if (next && typeof playSound === 'function') {
          playSound('ding');
        }
      });
    });

    document.querySelectorAll('[data-pcg-reload]').forEach((btn) => {
      if (btn.getAttribute('data-pcg-bound') === 'true') return;
      btn.setAttribute('data-pcg-bound', 'true');
      btn.addEventListener('click', () => {
        if (typeof window !== 'undefined' && window.location && window.location.reload) {
          window.location.reload();
        }
      });
    });
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    if (!window._pcgShellListenersBound) {
      window._pcgShellListenersBound = true;
      window.addEventListener('pcg:soundchange', (e) => {
        const enabled = e && e.detail ? Boolean(e.detail.enabled) : isSoundEnabled();
        syncSoundButtons(enabled);
      });
      window.addEventListener('storage', (e) => {
        if (!e || e.key === 'pcg_sound_enabled') {
          syncSoundButtons();
        }
      });
    }
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
    document.addEventListener('DOMContentLoaded', initPcgShell);
  } else {
    initPcgShell();
  }
}
