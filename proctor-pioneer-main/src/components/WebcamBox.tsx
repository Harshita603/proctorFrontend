import { useEffect } from 'react';

interface WebcamBoxProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  stream: MediaStream | null;
}

export const WebcamBox = ({ videoRef, stream }: WebcamBoxProps) => {
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [videoRef, stream]);

  return (
    <div className="relative w-48 h-36 rounded-lg overflow-hidden border-2 border-border shadow-lg bg-muted">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />
      <div className="absolute bottom-2 left-2 bg-destructive text-destructive-foreground px-2 py-1 rounded text-xs font-semibold">
        ● RECORDING
      </div>
    </div>
  );
};
