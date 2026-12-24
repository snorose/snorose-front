import confetti from 'canvas-confetti';

const emitSnow = () => {
  const columns = 24;

  for (let column = 0; column < columns; column += 1) {
    confetti({
      particleCount: 5,
      origin: {
        x: (column + Math.random()) / columns,
        y: -Math.random() * 0.25,
      },
      shapes: ['circle'],
      colors: ['#FFFFFF', '#E0F2FE', '#BAE6FD'],
      startVelocity: 0,
      gravity: 0.65 + Math.random() * 0.65,
      drift: (Math.random() - 0.5) * 0.8,
      ticks: 230,
      scalar: 0.5 + Math.random() * 0.5,
      disableForReducedMotion: true,
    });
  }
};

export const fireSnow = () => {
  emitSnow();

  for (let delay = 1000; delay <= 4000; delay += 1000) {
    setTimeout(emitSnow, delay);
  }
};

export const fireConfetti = (options = {}) => {
  try {
    const {
      count = 200,
      origin = { y: 0.7 },
      colors = [
        '#FFD700', // 금색
        '#FF6B6B', // 빨간색
        '#4ECDC4', // 청록색
        '#45B7D1', // 파란색
        '#96CEB4', // 연두색
        '#FFEAA7', // 노란색
      ],
    } = options;

    const defaults = {
      origin,
      colors,
    };

    function fire(particleRatio, opts) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    // 여러 단계의 폭죽 효과로 화려한 연출
    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });

    fire(0.2, {
      spread: 60,
    });

    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  } catch (error) {
    console.warn('폭죽 효과 실행 중 오류:', error);
  }
};
