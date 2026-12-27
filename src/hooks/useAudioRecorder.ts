import { useCallback, useEffect, useRef, useState } from 'react';
import { detectSpeechCapabilities } from '../services/speechService';

export type MicPermissionState = 'prompt' | 'granted' | 'denied' | 'unknown';

export function useAudioRecorder(options?: { onRecordingComplete?: (blob: Blob, durationSec: number) => void }) {
  const { recorderSupported } = detectSpeechCapabilities();
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [mimeType, setMimeType] = useState<string>('audio/webm');
  const [durationSec, setDurationSec] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<MicPermissionState>('unknown');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const durationRef = useRef<number>(0);
  const audioUrlRef = useRef<string | null>(null);
  const onCompleteRef = useRef(options?.onRecordingComplete);
  onCompleteRef.current = options?.onRecordingComplete;

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
    let active = true;
    navigator.permissions
      .query({ name: 'microphone' as PermissionName })
      .then((status) => {
        if (!active) return;
        setPermissionState(status.state as MicPermissionState);
        status.onchange = () => {
          if (active) setPermissionState(status.state as MicPermissionState);
        };
      })
      .catch(() => {
        if (active) setPermissionState('unknown');
      });
    return () => {
      active = false;
    };
  }, []);

  const releaseTracks = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const clearRecording = useCallback(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
    setAudioBlob(null);
    setDurationSec(0);
    durationRef.current = 0;
    setError(null);
  }, []);

  const startRecording = useCallback(async () => {
    if (!recorderSupported) {
      setError('Запись голоса (MediaRecorder API) не поддерживается этим браузером.');
      return;
    }

    clearRecording();
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setPermissionState('granted');
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const resolvedMime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: resolvedMime });
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setMimeType(resolvedMime);
        setAudioBlob(blob);
        setAudioUrl(url);
        setIsRecording(false);
        releaseTracks();
        onCompleteRef.current?.(blob, Math.max(1, durationRef.current));
      };

      recorder.onerror = () => {
        setError('Произошла ошибка во время записи аудио.');
        setIsRecording(false);
        releaseTracks();
      };

      recorder.start();
      setIsRecording(true);
      setDurationSec(0);
      durationRef.current = 0;

      timerRef.current = window.setInterval(() => {
        setDurationSec((prev) => {
          const next = prev + 1;
          durationRef.current = next;
          if (next >= 60) {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
              mediaRecorderRef.current.stop();
            }
            return 60;
          }
          return next;
        });
      }, 1000);
    } catch (err) {
      releaseTracks();
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setPermissionState('denied');
          setError(
            'Доступ к микрофону отклонён. Разрешите микрофон в адресной строке браузера и попробуйте снова.'
          );
          return;
        }
        if (err.name === 'NotFoundError') {
          setError('Микрофон не обнаружен. Подключите устройство записи.');
          return;
        }
      }
      setError('Не удалось получить доступ к микрофону.');
    }
  }, [clearRecording, recorderSupported, releaseTracks]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    } else {
      setIsRecording(false);
      releaseTracks();
    }
  }, [releaseTracks]);

  useEffect(() => {
    return () => {
      releaseTracks();
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, [releaseTracks]);

  return {
    recorderSupported,
    permissionState,
    isRecording,
    audioUrl,
    audioBlob,
    mimeType,
    durationSec,
    error,
    startRecording,
    stopRecording,
    clearRecording,
  };
}
