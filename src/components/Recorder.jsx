import { useState, useRef, useEffect } from 'react';
import VideoPreview from './VideoPreview.jsx';

/**
 * Recorder
 * --------
 * The core feature of the app. Uses the browser's MediaRecorder API,
 * together with getDisplayMedia (screen sharing), to record the user's
 * entire screen and produce a downloadable .webm file.
 *
 * State:
 *  - isRecording:    whether a recording is currently in progress
 *  - elapsedSeconds: seconds elapsed since the recording started (for the timer)
 *  - videoUrl:       object URL of the finished recording, used for preview/download
 *  - message:        { type: 'success' | 'error', text } shown to the user
 *
 * Refs (values that must persist across renders but shouldn't trigger
 * re-renders themselves):
 *  - mediaRecorderRef: the active MediaRecorder instance
 *  - streamRef:        the active MediaStream (screen + audio tracks)
 *  - chunksRef:        array collecting recorded Blob chunks
 *  - timerRef:         the setInterval id for the timer, so we can clear it
 */
function Recorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [videoUrl, setVideoUrl] = useState(null);
  const [message, setMessage] = useState(null); // { type, text }

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  // Clean up the interval and any active tracks if the component unmounts
  // mid-recording, so we don't leak timers or leave the screen share on.
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // Formats a raw second count as mm:ss for the on-screen timer
  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const startRecording = async () => {
    setMessage(null);

    // MediaRecorder / getDisplayMedia aren't available in every browser
    // or context (e.g. non-secure origins) — check up front.
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setMessage({
        type: 'error',
        text: 'Screen recording is not supported in this browser.',
      });
      return;
    }

    try {
      // Ask the user to pick a screen/window/tab to share.
      // "audio: true" attempts to also capture system audio where supported.
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
      });

      streamRef.current = stream;
      chunksRef.current = [];

      // Prefer vp9 for better compression, but fall back gracefully
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      // Collect data as it becomes available
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      // Once stopped, assemble the chunks into a single Blob and
      // create an object URL so <video> and the download link can use it
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setMessage({ type: 'success', text: 'Recording saved! Preview it below.' });
      };

      // If the user stops sharing via the browser's own "Stop sharing"
      // control (instead of our Stop button), treat it the same way.
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        stopRecording();
      });

      mediaRecorder.start();
      setIsRecording(true);
      setElapsedSeconds(0);
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      // Most commonly thrown when the user cancels the screen-share prompt
      setMessage({
        type: 'error',
        text:
          err.name === 'NotAllowedError'
            ? 'Screen recording permission was denied.'
            : `Could not start recording: ${err.message}`,
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    clearInterval(timerRef.current);
    setIsRecording(false);
  };

  const startNewRecording = () => {
    // Let the user discard the current preview and record again
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setMessage(null);
    setElapsedSeconds(0);
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <div className="animate-fadeIn">
        <h1 className="font-display text-3xl font-bold text-slate-800">Recorder</h1>
        <p className="text-slate-500 mt-1">
          Capture your entire screen, then preview and download the result.
        </p>
      </div>

      {/* Main recorder card */}
      <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center animate-fadeIn">
        {/* Status indicator */}
        <div className="flex flex-col items-center gap-3">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center ${
              isRecording ? 'bg-rec-500 animate-pulseRing' : 'bg-slate-100'
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full ${
                isRecording ? 'bg-white' : 'bg-slate-400'
              }`}
            />
          </div>

          {/* Timer */}
          <div className="font-display text-4xl font-semibold tabular-nums text-slate-800">
            {formatTime(elapsedSeconds)}
          </div>
          <p className="text-sm text-slate-400">
            {isRecording ? 'Recording in progress…' : 'Ready to record'}
          </p>
        </div>

        {/* Controls */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={startRecording}
            disabled={isRecording}
            className="px-6 py-3 rounded-full bg-accent-500 text-white font-medium shadow-sm shadow-accent-500/30 transition-all duration-150 hover:bg-accent-600 active:scale-95 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed"
          >
            ● Start Recording
          </button>
          <button
            onClick={stopRecording}
            disabled={!isRecording}
            className="px-6 py-3 rounded-full bg-white border border-slate-300 text-slate-700 font-medium transition-all duration-150 hover:border-rec-500 hover:text-rec-600 active:scale-95 disabled:bg-slate-50 disabled:text-slate-300 disabled:border-slate-200 disabled:cursor-not-allowed"
          >
            ■ Stop Recording
          </button>
        </div>

        {/* Success / error messages */}
        {message && (
          <div
            role="status"
            className={`mt-6 px-4 py-3 rounded-xl text-sm font-medium animate-fadeIn ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {message.type === 'success' ? '✓ ' : '⚠ '}
            {message.text}
          </div>
        )}
      </div>

      {/* Preview + download, plus a way to reset and record again */}
      <VideoPreview videoUrl={videoUrl} />
      {videoUrl && !isRecording && (
        <div className="mt-4 text-center">
          <button
            onClick={startNewRecording}
            className="text-sm text-accent-600 hover:text-accent-700 font-medium underline underline-offset-4"
          >
            Record another clip
          </button>
        </div>
      )}
    </div>
  );
}

export default Recorder;
