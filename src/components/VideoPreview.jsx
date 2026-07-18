/**
 * VideoPreview
 * ------------
 * Shown once a recording has finished. It plays back the recorded
 * clip via a normal <video> tag and offers a "Download" button that
 * saves the blob to disk as a .webm file.
 *
 * Props:
 *  - videoUrl: an object URL (from URL.createObjectURL) pointing at the
 *              recorded Blob. Null/undefined until a recording exists.
 */
function VideoPreview({ videoUrl }) {
  if (!videoUrl) return null;

  // Build a friendly, timestamped filename for the download
  const fileName = `screen-recording-${new Date()
    .toISOString()
    .slice(0, 19)
    .replace(/[:T]/g, '-')}.webm`;

  return (
    <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm animate-fadeIn">
      <h3 className="font-display font-semibold text-slate-800 mb-3">Preview</h3>

      <video
        src={videoUrl}
        controls
        className="w-full rounded-xl bg-black aspect-video"
      />

      <div className="mt-4 flex justify-end">
        <a
          href={videoUrl}
          download={fileName}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent-500 text-white text-sm font-medium hover:bg-accent-600 active:scale-95 transition-all duration-150 shadow-sm shadow-accent-500/30"
        >
          ⬇ Download Recording
        </a>
      </div>
    </div>
  );
}

export default VideoPreview;
