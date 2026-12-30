interface PaperWaveProps {
  fillTop?: string;
  fillMid?: string;
  fillFront: string;
  flip?: boolean;
}

export function PaperWave({
  fillMid = 'rgba(225, 221, 212, 0.85)',
  fillFront,
  flip = false,
}: PaperWaveProps) {
  return (
    <div
      className={flip ? 'paper-wave paper-wave--flip' : 'paper-wave'}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 110" preserveAspectRatio="none">
        <path
          className="paper-wave__mid"
          fill={fillMid}
          d="M0,58 C240,14 420,92 720,48 C1020,4 1220,82 1440,36 L1440,110 L0,110 Z"
        />
        <path
          className="paper-wave__front"
          fill={fillFront}
          d="M0,74 C280,104 490,26 780,66 C1050,102 1260,34 1440,68 L1440,110 L0,110 Z"
        />
      </svg>
    </div>
  );
}
