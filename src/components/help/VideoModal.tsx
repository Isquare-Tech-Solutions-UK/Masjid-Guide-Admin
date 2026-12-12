'use client';

import Modal from '@/components/ui/Modal';
import ModalCloseButton from '@/components/ui/ModalCloseButton';
import { youTubeEmbed, type HelpVideo } from '@/lib/help-topics';

/** Plays a help video over the dashboard: YouTube in an embed, anything else in the browser's own player. */
export default function VideoModal({ video, onClose }: { video: HelpVideo | null; onClose: () => void }) {
  const url = video?.url ?? null;
  const embed = url ? youTubeEmbed(url) : null;
  return (
    <Modal isOpen={!!url} onClose={onClose} className="max-w-[880px] overflow-hidden">
      {video && url && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-[12px] px-[20px] py-[14px]">
            <h2 className="font-urbanist font-semibold text-[18px] leading-[24px] text-[var(--color-text-primary)]">{video.title}</h2>
            <ModalCloseButton onClick={onClose} />
          </div>
          <div className="aspect-video bg-black">
            {embed ? (
              <iframe
                src={embed}
                title={video.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="size-full border-0"
              />
            ) : (
              <video src={url} controls autoPlay playsInline className="size-full" />
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
