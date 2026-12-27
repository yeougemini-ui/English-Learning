import { useCallback, useEffect, useState } from 'react';
import {
  detectSpeechCapabilities,
  EnglishVoiceOption,
  getEnglishVoices,
  speakEnglishSequence,
  speakEnglishText,
  stopSpeaking,
  subscribeVoicesChanged,
} from '../services/speechService';
import { useProgress } from './useProgress';

export function useSpeech() {
  const { data, updateSettings, logListen } = useProgress();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeText, setActiveText] = useState<string | null>(null);
  const [activeSequenceIndex, setActiveSequenceIndex] = useState<number>(-1);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [voices, setVoices] = useState<EnglishVoiceOption[]>(() => getEnglishVoices());

  const capabilities = detectSpeechCapabilities();

  useEffect(() => {
    if (!capabilities.ttsSupported) return;
    const refresh = () => setVoices(getEnglishVoices());
    refresh();
    const unsub = subscribeVoicesChanged(refresh);
    const timer = window.setTimeout(refresh, 300);
    return () => {
      unsub();
      window.clearTimeout(timer);
    };
  }, [capabilities.ttsSupported]);

  const speak = useCallback(
    (text: string, rateOverride?: number, onEnded?: () => void) => {
      if (!capabilities.ttsSupported) {
        setSpeechError('Озвучивание (Web Speech API) не поддерживается этим браузером.');
        return;
      }
      setSpeechError(null);
      setActiveText(text);
      logListen();
      speakEnglishText(text, {
        lang: data.settings.speechLang,
        rate: rateOverride ?? data.settings.speechRate,
        voiceUri: data.settings.speechVoiceUri || undefined,
        onStart: () => setIsSpeaking(true),
        onEnd: () => {
          setIsSpeaking(false);
          setActiveText(null);
          onEnded?.();
        },
        onError: (msg) => {
          setIsSpeaking(false);
          setActiveText(null);
          setSpeechError(msg);
        },
      });
    },
    [
      capabilities.ttsSupported,
      data.settings.speechLang,
      data.settings.speechRate,
      data.settings.speechVoiceUri,
      logListen,
    ]
  );

  const speakSequence = useCallback(
    (
      lines: Array<{ text: string; rate?: number; pitch?: number }>,
      rateOverride?: number,
      onEnded?: () => void
    ) => {
      if (!capabilities.ttsSupported) {
        setSpeechError('Озвучивание (Web Speech API) не поддерживается этим браузером.');
        return;
      }
      setSpeechError(null);
      setIsSpeaking(true);
      logListen();
      speakEnglishSequence(lines, {
        lang: data.settings.speechLang,
        rate: rateOverride ?? data.settings.speechRate,
        voiceUri: data.settings.speechVoiceUri || undefined,
        onLineChange: (idx) => setActiveSequenceIndex(idx),
        onEnd: () => {
          setIsSpeaking(false);
          setActiveSequenceIndex(-1);
          onEnded?.();
        },
        onError: (msg) => {
          setIsSpeaking(false);
          setActiveSequenceIndex(-1);
          setSpeechError(msg);
        },
      });
    },
    [
      capabilities.ttsSupported,
      data.settings.speechLang,
      data.settings.speechRate,
      data.settings.speechVoiceUri,
      logListen,
    ]
  );

  const stop = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setActiveText(null);
    setActiveSequenceIndex(-1);
  }, []);

  const setVoiceUri = useCallback(
    (voiceUri: string) => {
      updateSettings({ speechVoiceUri: voiceUri });
    },
    [updateSettings]
  );

  const setSpeechRate = useCallback(
    (rate: number) => {
      updateSettings({ speechRate: rate });
    },
    [updateSettings]
  );

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  return {
    isSpeaking,
    activeText,
    activeSequenceIndex,
    speechError,
    ttsSupported: capabilities.ttsSupported,
    voices,
    selectedVoiceUri: data.settings.speechVoiceUri ?? '',
    speechRate: data.settings.speechRate,
    setVoiceUri,
    setSpeechRate,
    speak,
    speakSequence,
    stop,
  };
}
