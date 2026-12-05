import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Music, MessageSquare, Play, Loader2 } from 'lucide-react';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { getAvatarMeta } from '../config/avatars';
import {
  CHILD_VOICE_PROFILES,
  DEFAULT_VOICE_PROFILE_ID,
  getVoiceProfile,
} from '../config/voices';

const SPEED_OPTIONS = [
  { id: 'slow', label: 'Yavaş' },
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Hızlı' },
];

export function AudioSettingsPopover({ profile, onUpdateSettings }) {
  const [open, setOpen] = useState(false);
  const [voiceState, setVoiceState] = useState(() => voiceService.getState());
  const popoverRef = useRef(null);

  const sfxEnabled = profile.sfxEnabled ?? profile.voiceEnabled ?? true;
  const speechEnabled = profile.speechEnabled ?? profile.voiceEnabled ?? true;
  const speechRate = profile.speechRate || 'normal';
  const voiceProfileId = getVoiceProfile(profile.voiceProfileId || DEFAULT_VOICE_PROFILE_ID).id;
  const soundVolume = typeof profile.soundVolume === 'number' ? profile.soundVolume : 0.7;
  const anySoundOn = sfxEnabled || speechEnabled;

  useEffect(() => voiceService.subscribeState(setVoiceState), []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const applyAudioUpdate = (patch) => {
    const nextSfx = patch.sfxEnabled ?? sfxEnabled;
    const nextSpeech = patch.speechEnabled ?? speechEnabled;
    const nextVol = patch.soundVolume ?? soundVolume;
    const nextRate = patch.speechRate ?? speechRate;
    const nextVoiceId = patch.voiceProfileId ?? voiceProfileId;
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
    soundService.playCorrect(3);
    voiceService.speak(
      `Merhaba ${profile.name}! Ben ${mascot.label}. Sesler harika çalışıyor!`,
      {
        force: true,
        voiceProfileId: overrideVoiceId,
        grade: profile.grade,
        tone: 'welcome',
      }
    );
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
          className="absolute right-0 top-full z-40 mt-2 w-76 p-4 rounded-2xl bg-white border border-slate-200 shadow-xl space-y-3.5"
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

          {/* 4 Gemini TTS Avatar Ses Profili */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-slate-500">Yapay Zeka Sesi</span>
              <span className="font-bold text-indigo-600">
                {getVoiceProfile(voiceProfileId).voiceName}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CHILD_VOICE_PROFILES.map((vp) => {
                const active = vp.id === voiceProfileId;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => {
                      soundService.playVoiceCue(vp.id);
                      applyAudioUpdate({ voiceProfileId: vp.id });
                      handleTestAudio(vp.id);
                    }}
                    className={`px-2.5 py-2 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold leading-tight">{vp.label}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          active
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {vp.voiceName}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">{vp.desc}</div>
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
                <Loader2 size={13} className="animate-spin" /> Yapay Zeka Sesi: {voiceState.activeVoiceName}…
              </>
            ) : voiceState.isSpeaking ? (
              <>
                <Volume2 size={13} /> Yapay Zeka Sesi: {voiceState.activeVoiceName}
              </>
            ) : (
              <>
                <Play size={13} className="fill-current" /> Sesi Test Et ({getVoiceProfile(voiceProfileId).voiceName})
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
