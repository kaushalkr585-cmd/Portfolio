import React, { useState } from 'react';
import { getWallpaperById, XP_WALLPAPERS } from '../data/wallpapers';
import { xpSound } from '../lib/sound';
import type { ScreenSaverId, SystemSettings, ThemeId, WallpaperFit } from '../types/os';

interface DisplayPropertiesProps {
  settings: SystemSettings;
  onChange: (patch: Partial<SystemSettings>) => void;
  onTestScreenSaver: (mode: ScreenSaverId) => void;
  onResetIcons: () => void;
  onClose: () => void;
}

const THEMES: Array<{ id: ThemeId; name: string; bar: string; task: string; start: string }> = [
  { id: 'luna-blue', name: 'Windows XP (Blue)', bar: '#0054e3', task: '#245edb', start: '#3c9b3c' },
  { id: 'olive-green', name: 'Windows XP (Olive Green)', bar: '#7d964c', task: '#6b843b', start: '#d87a30' },
  { id: 'silver', name: 'Windows XP (Silver)', bar: '#a6aabe', task: '#9ea2b8', start: '#3c9b3c' },
];

type TabId = 'themes' | 'desktop' | 'screensaver' | 'appearance' | 'settings';

export const DisplayProperties: React.FC<DisplayPropertiesProps> = ({
  settings,
  onChange,
  onTestScreenSaver,
  onResetIcons,
  onClose,
}) => {
  const [tab, setTab] = useState<TabId>('desktop');
  const [draft, setDraft] = useState<SystemSettings>({ ...settings });
  const [dirty, setDirty] = useState(false);

  const patchDraft = (patch: Partial<SystemSettings>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const applyDraft = () => {
    onChange(draft);
    setDirty(false);
    xpSound.play('ding', 0.35);
  };

  const handleOk = () => {
    if (dirty) onChange(draft);
    onClose();
  };

  const wp = draft.wallpaperId === 'none' ? null : getWallpaperById(draft.wallpaperId);
  const themeInfo = THEMES.find((t) => t.id === draft.theme) ?? THEMES[0];

  const previewBg: React.CSSProperties = !wp
    ? { backgroundColor: draft.backgroundColor }
    : draft.wallpaperFit === 'tile'
      ? { backgroundColor: draft.backgroundColor, backgroundImage: `url('${wp.src}')`, backgroundRepeat: 'repeat', backgroundSize: '36%' }
      : draft.wallpaperFit === 'center'
        ? { backgroundColor: draft.backgroundColor, backgroundImage: `url('${wp.src}')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: '70%' }
        : draft.wallpaperFit === 'contain'
          ? { backgroundColor: draft.backgroundColor, backgroundImage: `url('${wp.src}')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: 'contain' }
          : { backgroundColor: draft.backgroundColor, backgroundImage: `url('${wp.src}')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: '100% 100%' };

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'themes', label: 'Themes' },
    { id: 'desktop', label: 'Desktop' },
    { id: 'screensaver', label: 'Screen Saver' },
    { id: 'appearance', label: 'Appearance' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '10px 10px 9px', background: '#ece9d8', fontFamily: 'Tahoma, sans-serif' }}>
      {/* Authentic XP Tabs with orange active highlight strip */}
      <div style={{ display: 'flex', gap: 1, paddingLeft: 2, position: 'relative', zIndex: 2 }}>
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: active ? '4px 8px 5px' : '3px 7px 3px',
                fontSize: 11,
                border: '1px solid #919b9c',
                borderTop: active ? '2px solid #e68b2c' : '1px solid #919b9c',
                borderBottom: active ? '1px solid #fcfcfe' : '1px solid #919b9c',
                borderRadius: '3px 3px 0 0',
                background: active ? '#fcfcfe' : 'linear-gradient(180deg, #fff 0%, #ece9d8 100%)',
                marginBottom: active ? -1 : 1,
                marginTop: active ? 0 : 2,
                color: '#000',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main White-Cream Tab Panel */}
      <div style={{ flex: 1, background: '#fcfcfe', border: '1px solid #919b9c', padding: '14px 14px 12px', display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
        {/* Authentic XP Pale-Silver Flat Monitor Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 2 }}>
          <div style={{ width: 170, padding: '8px 9px 10px', background: 'linear-gradient(180deg, #f5f6f8 0%, #dcdfe5 72%, #b5bbc4 100%)', borderRadius: '6px 6px 4px 4px', border: '1px solid #8a9099', boxShadow: '0 2px 5px rgba(0,0,0,0.16)' }}>
            <div style={{ height: 102, border: '1px solid #596069', position: 'relative', overflow: 'hidden', ...previewBg }}>
              {(tab === 'themes' || tab === 'appearance') && (
                <>
                  <div style={{ position: 'absolute', left: 20, top: 18, right: 20, bottom: 26, background: '#ece9d8', border: `2px solid ${themeInfo.bar}`, borderRadius: '3px 3px 0 0', overflow: 'hidden' }}>
                    <div style={{ height: 12, background: themeInfo.bar }} />
                  </div>
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 10, background: themeInfo.task }}>
                    <div style={{ width: 22, height: '100%', background: themeInfo.start, borderRadius: '0 4px 4px 0' }} />
                  </div>
                </>
              )}
              {tab === 'screensaver' && (
                <div style={{ position: 'absolute', inset: 0, background: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontFamily: 'var(--xp-mono)' }}>
                  {draft.screenSaver === 'none' ? '(None)' : draft.screenSaver === 'starfield' ? '★ · * ✦ · *' : draft.screenSaver === 'mystify' ? '◇ Mystify ◇' : 'Portfolio XP'}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <span style={{ width: 6, height: 3, borderRadius: 1, background: '#5cb85c', display: 'inline-block' }} />
            </div>
          </div>
          {/* Monitor Stand */}
          <div style={{ width: 32, height: 7, background: 'linear-gradient(90deg, #b6bcc5, #eef0f3, #a6adb8)', border: '1px solid #8a9099', borderTop: 'none' }} />
          <div style={{ width: 78, height: 5, background: 'linear-gradient(180deg, #dfe3ea, #b2b8c2)', border: '1px solid #8a9099', borderRadius: 2 }} />
        </div>

        {/* DESKTOP TAB (exact VM layout) */}
        {tab === 'desktop' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minHeight: 0 }}>
            <div style={{ fontSize: 11 }}>Background:</div>
            <div style={{ display: 'flex', gap: 10, flex: 1, minHeight: 154 }}>
              <div style={{ flex: 1, border: '1px solid #7f9db9', background: '#fff', overflowY: 'auto', padding: 1 }}>
                <button
                  type="button"
                  onClick={() => patchDraft({ wallpaperId: 'none' })}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '2px 5px',
                    border: 'none',
                    background: draft.wallpaperId === 'none' ? '#316ac5' : 'transparent',
                    color: draft.wallpaperId === 'none' ? '#fff' : '#000',
                    fontSize: 11,
                    textAlign: 'left',
                  }}
                >
                  <img src="/xp/icons/warning-circle.png" alt="" style={{ width: 14, height: 14 }} />
                  <span>(None)</span>
                </button>
                {XP_WALLPAPERS.map((item) => {
                  const active = item.id === draft.wallpaperId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => patchDraft({ wallpaperId: item.id })}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '2px 5px',
                        border: 'none',
                        background: active ? '#316ac5' : 'transparent',
                        color: active ? '#fff' : '#000',
                        fontSize: 11,
                        textAlign: 'left',
                      }}
                    >
                      <img src="/xp/icons/my-pictures.png" alt="" style={{ width: 14, height: 14 }} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ width: 92, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button type="button" className="xp-btn" style={{ width: '100%', minWidth: 0, padding: '3px 6px' }} onClick={() => patchDraft({ wallpaperId: XP_WALLPAPERS[Math.floor(Math.random() * XP_WALLPAPERS.length)].id })}>
                  Browse...
                </button>

                <div>
                  <label htmlFor="dp-pos" style={{ display: 'block', fontSize: 11, marginBottom: 3 }}>Position:</label>
                  <select id="dp-pos" className="xp-input" style={{ width: '100%', padding: '2px 3px' }} value={draft.wallpaperFit} onChange={(e) => patchDraft({ wallpaperFit: e.target.value as WallpaperFit })}>
                    <option value="cover">Stretch</option>
                    <option value="center">Center</option>
                    <option value="tile">Tile</option>
                    <option value="contain">Fit</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="dp-color" style={{ display: 'block', fontSize: 11, marginBottom: 3 }}>Color:</label>
                  <input id="dp-color" type="color" value={draft.backgroundColor} onChange={(e) => patchDraft({ backgroundColor: e.target.value })} style={{ width: '100%', height: 22, padding: 1, border: '1px solid #7f9db9', background: '#ece9d8' }} />
                </div>
              </div>
            </div>

            <div style={{ marginTop: 4 }}>
              <button
                type="button"
                className="xp-btn"
                style={{ minWidth: 120 }}
                onClick={() => patchDraft({ showDesktopIcons: !draft.showDesktopIcons })}
              >
                {draft.showDesktopIcons ? 'Customize Desktop...' : 'Show Desktop Icons'}
              </button>
            </div>
          </div>
        )}

        {/* THEMES TAB */}
        {tab === 'themes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label htmlFor="dp-theme-sel" style={{ fontSize: 11 }}>Theme:</label>
            <select
              id="dp-theme-sel"
              className="xp-input"
              value={draft.theme}
              onChange={(e) => patchDraft({ theme: e.target.value as ThemeId })}
            >
              {THEMES.map((th) => <option key={th.id} value={th.id}>{th.name}</option>)}
            </select>
            <div style={{ fontSize: 11, color: '#444', lineHeight: 1.45 }}>
              A theme is a background plus a set of sounds, icons, and other elements to help you personalize your computer with one click.
            </div>
          </div>
        )}

        {/* SCREEN SAVER TAB */}
        {tab === 'screensaver' && (
          <fieldset style={{ border: '1px solid #d0d0bf', padding: '8px 10px', margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <legend style={{ fontSize: 11, padding: '0 4px' }}>Screen saver</legend>
            <div style={{ display: 'flex', gap: 6 }}>
              <select className="xp-input" style={{ flex: 1 }} value={draft.screenSaver} onChange={(e) => patchDraft({ screenSaver: e.target.value as ScreenSaverId })}>
                <option value="starfield">Starfield</option>
                <option value="mystify">Mystify Your Mind</option>
                <option value="xp-logo">Bouncing Portfolio XP</option>
                <option value="none">(None)</option>
              </select>
              <button type="button" className="xp-btn" disabled={draft.screenSaver === 'none'} onClick={() => onTestScreenSaver(draft.screenSaver)}>Preview</button>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
              <span>Wait:</span>
              <input type="number" className="xp-input" min={1} max={30} value={draft.screenSaverMinutes} onChange={(e) => patchDraft({ screenSaverMinutes: Math.max(1, Number(e.target.value) || 2) })} style={{ width: 48 }} />
              <span>minutes</span>
            </label>
          </fieldset>
        )}

        {/* APPEARANCE TAB */}
        {tab === 'appearance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, marginBottom: 3 }}>Color scheme:</label>
              <select className="xp-input" style={{ width: '100%' }} value={draft.theme} onChange={(e) => patchDraft({ theme: e.target.value as ThemeId })}>
                {THEMES.map((th) => <option key={th.id} value={th.id}>{th.name}</option>)}
              </select>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11 }}>
              <input type="checkbox" checked={draft.crtScanlines} onChange={(e) => patchDraft({ crtScanlines: e.target.checked })} />
              <span>Enable CRT scanline overlay</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11 }}>
              <input type="checkbox" checked={draft.largeIcons} onChange={(e) => patchDraft({ largeIcons: e.target.checked })} />
              <span>Use large desktop icons</span>
            </label>
            <button type="button" className="xp-btn" style={{ alignSelf: 'flex-start' }} onClick={onResetIcons}>Reset Icon Positions</button>
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 11 }}>Display: <strong>Interactive Browser Monitor</strong></div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11 }}>
              <span>System Volume:</span>
              <input type="range" min={0} max={100} value={draft.volume} onChange={(e) => patchDraft({ volume: Number(e.target.value) })} />
              <span>{draft.volume}%</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11 }}>
              <input type="checkbox" checked={draft.muted} onChange={(e) => patchDraft({ muted: e.target.checked })} />
              <span>Mute system sounds</span>
            </label>
            <button type="button" className="xp-btn" style={{ alignSelf: 'flex-start' }} onClick={() => xpSound.play('tada')}>Test Sound</button>
          </div>
        )}
      </div>

      {/* Authentic XP Bottom OK / Cancel / Apply Row */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, paddingTop: 9 }}>
        <button type="button" className="xp-btn default" style={{ minWidth: 74 }} onClick={handleOk}>OK</button>
        <button type="button" className="xp-btn" style={{ minWidth: 74 }} onClick={onClose}>Cancel</button>
        <button type="button" className="xp-btn" style={{ minWidth: 74 }} disabled={!dirty} onClick={applyDraft}>Apply</button>
      </div>
    </div>
  );
};
