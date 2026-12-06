import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  MessageSquare,
  Music,
  Play,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { getAvatarMeta } from '../config/avatars';
import {
  DEFAULT_VOICE_PROFILE_ID,
  PRIMARY_VOICE_PROFILES,
  getPrimaryVoiceProfile,
} from '../config/voices';

const SPEED_OPTIONS = [
  { id: 'slow', label: 'Yavaş' },
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Hızlı' },
];

function useDismissPopover(open, ref, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        onClose();
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, ref, onClose]);
}

export function EntryAudioSettingsPopover({
  voiceProfileId = DEFAULT_VOICE_PROFILE_ID,
  soundVolume = 0.8,
  speechRate = 'normal',
  muted = false,
  onUnmute,
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const [voiceState, setVoiceState] = useState(() => voiceService.getState());
  const popoverRef = useRef(null);

  const activeVoice = getPrimaryVoiceProfile(voiceProfileId);
  const safeVolume = typeof soundVolume === 'number' && Number.isFinite(soundVolume) ? soundVolume : 0.8;
  const safeSpeed = SPEED_OPTIONS.some((item) => item.id === speechRate) ? speechRate : 'normal';

  useEffect(() => voiceService.subscribeState(setVoiceState), []);
  useDismissPopover(open, popoverRef, () => setOpen(false));

  const applyUpdate = (patch) => {
    const nextVoiceId = getPrimaryVoiceProfile(patch.voiceProfileId ?? activeVoice.id).id;
    const nextVolume =
      typeof patch.soundVolume === 'number' && Number.isFinite(patch.soundVolume)
        ? Math.max(0.1, Math.min(1, patch.soundVolume))
        : safeVolume;
    const nextRate = patch.speechRate ?? safeSpeed;

    soundService.configure({ enabled: !muted, volume: nextVolume });
    voiceService.configure({
      enabled: !muted,
      rate: nextRate,
      volume: nextVolume,
      voiceProfileId: nextVoiceId,
    });

    onChange?.({
      voiceProfileId: nextVoiceId,
      soundVolume: nextVolume,
      speechRate: nextRate,
    });
  };

  const handleTestAudio = (overrideVoiceId = activeVoice.id) => {
    const targetVoice = getPrimaryVoiceProfile(overrideVoiceId);
    if (muted && typeof onUnmute === 'function') {
      onUnmute();
    }
    soundService.configure({ enabled: true, volume: safeVolume });
    voiceService.testVoice({
      text: 'Merhaba kâşif! Ben Kâşif Baykuş. Sesler harika çalışıyor!',
      audioKey: 'welcome_owl',
      voiceProfileId: targetVoice.id,
      volume: safeVolume,
      speed: safeSpeed,
      grade: 1,
    });
  };

  return (
    <div className="relative" ref={popoverRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Ses ayarları"
        title="Ses Ayarları"
        className={`min-h-[48px] md:landscape:min-h-[44px] min-w-[48px] inline-flex items-center justify-center rounded-xl border transition cursor-pointer shrink-0 ${
          open
            ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-xs'
            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-700'
        }`}
      >
        <Settings size={17} className={open ? 'rotate-45 transition-transform' : 'transition-transform'} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Ses ayarları"
          className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] p-4 rounded-2xl bg-white border border-slate-200 shadow-xl space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-900">Ses Ayarları</span>
            <span className="text-[11px] font-bold text-indigo-700">
              {activeVoice.displayLabel}
            </span>
          </div>

          {/* 2 Yerel Ses Profili: Öğretmen (Emel) & Çocuk (Leda) */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500">Konuşan Ses Profili</div>
            <div className="grid grid-cols-2 gap-2">
              {PRIMARY_VOICE_PROFILES.map((vp) => {
                const active = vp.id === activeVoice.id;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      applyUpdate({ voiceProfileId: vp.id });
                      if (!muted) {
                        soundService.playVoiceCue(vp.id);
                      }
                    }}
                    className={`min-h-[54px] px-2.5 py-2 rounded-xl border-2 text-left transition cursor-pointer ${
                      active
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-950 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11.5px] font-extrabold leading-tight whitespace-nowrap">
                        {vp.displayLabel}
                      </span>
                      {active && (
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                          <Check size={10} />
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 line-clamp-1">{vp.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Okuma Hızı */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500">Okuma Hızı</div>
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={safeSpeed === opt.id}
                  onClick={() => {
                    applyUpdate({ speechRate: opt.id });
                    if (!muted) soundService.playClick();
                  }}
                  className={`min-h-[36px] py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    safeSpeed === opt.id
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ses Seviyesi */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>Ses Seviyesi</span>
              <span className="tabular-nums text-slate-700">%{Math.round(safeVolume * 100)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={safeVolume}
              onChange={(e) => applyUpdate({ soundVolume: Number(e.target.value) })}
              aria-label="Ses seviyesi"
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => handleTestAudio()}
            className="w-full min-h-[44px] py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {voiceState.isLoading ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Yükleniyor…
              </>
            ) : voiceState.isSpeaking ? (
              <>
                <Volume2 size={13} /> Çalıyor: {activeVoice.displayLabel}
              </>
            ) : (
              <>
                <Play size={13} className="fill-current" /> Sesi Test Et ({activeVoice.displayVoiceName})
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export function AudioSettingsPopover({ profile, onUpdateSettings }) {
  const [open, setOpen] = useState(false);
  const [voiceState, setVoiceState] = useState(() => voiceService.getState());
  const popoverRef = useRef(null);

  const sfxEnabled = profile.sfxEnabled ?? profile.voiceEnabled ?? true;
  const speechEnabled = profile.speechEnabled ?? profile.voiceEnabled ?? true;
  const speechRate = profile.speechRate || 'normal';
  const activeVoice = getPrimaryVoiceProfile(profile.voiceProfileId || DEFAULT_VOICE_PROFILE_ID);
  const voiceProfileId = activeVoice.id;
  const soundVolume = typeof profile.soundVolume === 'number' ? profile.soundVolume : 0.7;
  const anySoundOn = sfxEnabled || speechEnabled;

  useEffect(() => voiceService.subscribeState(setVoiceState), []);
  useDismissPopover(open, popoverRef, () => setOpen(false));

  const applyAudioUpdate = (patch) => {
    const nextSfx = patch.sfxEnabled ?? sfxEnabled;
    const nextSpeech = patch.speechEnabled ?? speechEnabled;
    const nextVol = patch.soundVolume ?? soundVolume;
    const nextRate = patch.speechRate ?? speechRate;
    const nextVoiceId = getPrimaryVoiceProfile(patch.voiceProfileId ?? voiceProfileId).id;
    const nextVoiceEnabled = nextSfx || nextSpeech;

    soundService.configure({ enabled: nextSfx, volume: nextVol });
    voiceService.configure({
      enabled: nextSpeech,
      rate: nextRate,
      volume: Math.min(1, nextVol + 0.15),
      voiceProfileId: nextVoiceId,
      grade: profile.grade,
    });

    onUpdateSettings({
      ...patch,
      sfxEnabled: nextSfx,
      speechEnabled: nextSpeech,
      speechRate: nextRate,
      voiceProfileId: nextVoiceId,
      soundVolume: nextVol,
      voiceEnabled: nextVoiceEnabled,
    });
  };

  const handleTestAudio = (overrideVoiceId = voiceProfileId) => {
    const mascot = getAvatarMeta(profile.avatar);
    const targetVoice = getPrimaryVoiceProfile(overrideVoiceId);
    soundService.playCorrect(3);
    voiceService.testVoice({
      text: `Merhaba ${profile.name}! Ben ${mascot.label}. Sesler harika çalışıyor!`,
      audioKey: 'welcome_owl',
      voiceProfileId: targetVoice.id,
      volume: Math.min(1, soundVolume + 0.15),
      speed: speechRate,
      grade: profile.grade,
    });
  };

  return (
    <div className="relative" ref={popoverRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Ses ve okuma ayarları"
        title={anySoundOn ? 'Ses ve Okuma Ayarları (Açık)' : 'Sesler Kapalı — Ayarlamak için dokun'}
        className={`p-2.5 rounded-xl border transition cursor-pointer shrink-0 ${
          anySoundOn
            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
            : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
        }`}
      >
        {anySoundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Hızlı ses ayarları"
          className="absolute right-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-1.5rem)] p-4 rounded-2xl bg-white border border-slate-200 shadow-xl space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900">Ses & Okuma Ayarları</span>
            <span className="text-[11px] font-bold text-slate-400 tabular-nums">
              %{Math.round(soundVolume * 100)}
            </span>
          </div>

          {/* Efekt Sesleri */}
          <button
            type="button"
            onClick={() => {
              const next = !sfxEnabled;
              applyAudioUpdate({ sfxEnabled: next });
              if (next) soundService.playClick();
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
              <Music size={15} className="text-indigo-600" /> Efekt & Melodi Sesleri
            </span>
            <span
              className={`w-10 h-5 rounded-full p-0.5 transition flex items-center ${
                sfxEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          {/* Sesli Okuma */}
          <button
            type="button"
            onClick={() => {
              const next = !speechEnabled;
              applyAudioUpdate({ speechEnabled: next });
              if (!next) voiceService.stop();
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
              <MessageSquare size={15} className="text-emerald-600" /> Sesli Soru Okuma
            </span>
            <span
              className={`w-10 h-5 rounded-full p-0.5 transition flex items-center ${
                speechEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          {/* 2 Yerel Ses Profili: Öğretmen (Emel) & Çocuk (Leda) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-slate-500">Konuşan Ses</span>
              <span className="font-bold text-indigo-600">{activeVoice.displayLabel}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PRIMARY_VOICE_PROFILES.map((vp) => {
                const active = vp.id === voiceProfileId;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      soundService.playVoiceCue(vp.id);
                      applyAudioUpdate({ voiceProfileId: vp.id });
                      handleTestAudio(vp.id);
                    }}
                    className={`px-2.5 py-2 rounded-xl border-2 text-left transition cursor-pointer ${
                      active
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-950'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11.5px] font-extrabold leading-tight whitespace-nowrap">
                        {vp.displayLabel}
                      </span>
                      {active && (
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                          <Check size={10} />
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 truncate">{vp.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Okuma Hızı */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500">Okuma Hızı</div>
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    applyAudioUpdate({ speechRate: opt.id });
                    soundService.playClick();
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    speechRate === opt.id
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ses Seviyesi */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>Ses Seviyesi</span>
              <span className="tabular-nums">%{Math.round(soundVolume * 100)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={soundVolume}
              onChange={(e) => applyAudioUpdate({ soundVolume: Number(e.target.value) })}
              aria-label="Ses seviyesi"
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => handleTestAudio()}
            className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {voiceState.isLoading ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Yükleniyor…
              </>
            ) : voiceState.isSpeaking ? (
              <>
                <Volume2 size={13} /> Çalıyor: {activeVoice.displayLabel}
              </>
            ) : (
              <>
                <Play size={13} className="fill-current" /> Sesi Test Et ({activeVoice.displayVoiceName})
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
