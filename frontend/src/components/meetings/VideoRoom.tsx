'use client';

import { useEffect, useRef } from 'react';
import type { DailyCall } from '@daily-co/daily-js';

interface VideoRoomProps {
  roomUrl: string;
  onLeave: () => void;
}

export default function VideoRoom({ roomUrl, onLeave }: VideoRoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Keep a stable ref to onLeave so the Daily listener doesn't go stale
  const onLeaveRef = useRef(onLeave);
  useEffect(() => { onLeaveRef.current = onLeave; }, [onLeave]);

  useEffect(() => {
    if (!containerRef.current) return;

    let call: DailyCall | null = null;

    async function init() {
      // Daily must load in the browser — dynamic import avoids SSR issues
      const DailyIframe = (await import('@daily-co/daily-js')).default;

      const frame = DailyIframe.createFrame(containerRef.current!, {
        url: roomUrl,
        showLeaveButton: false,       // we provide our own leave button
        showFullscreenButton: true,
        iframeStyle: {
          width: '100%',
          height: '100%',
          border: '0',
          borderRadius: '0',
        },
      });

      frame.on('left-meeting', () => onLeaveRef.current());
      frame.on('error', (ev: unknown) => {
        console.error('[Daily] error event', ev);
      });

      // join() is called automatically when createFrame receives a url.
      // But if the room hasn't started, explicitly joining is more reliable.
      await frame.join({ url: roomUrl });

      call = frame;
    }

    init().catch(console.error);

    return () => {
      call?.destroy().catch(() => {});
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomUrl]); // only re-init when roomUrl changes

  return (
    <div className="relative flex h-full w-full flex-col bg-black">
      {/* Daily iframe container — fills everything */}
      <div ref={containerRef} className="flex-1 w-full h-full" />

      {/* Leave button overlay */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10">
        <button
          onClick={onLeave}
          className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-red-700"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
          </svg>
          Leave meeting
        </button>
      </div>
    </div>
  );
}
