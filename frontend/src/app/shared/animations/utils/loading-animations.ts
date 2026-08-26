import { gsap } from 'gsap';

export function animateSkeletonShimmer(element: HTMLElement): () => void {
  const tl = gsap.fromTo(
    element,
    { backgroundPosition: '200% 0' },
    {
      backgroundPosition: '-200% 0',
      duration: 1.5,
      repeat: -1,
      ease: 'none',
    },
  );
  return () => tl.kill();
}

export function animatePulseGlow(element: HTMLElement, color = 'rgba(116, 185, 255, 0.4)'): () => void {
  const tl = gsap.fromTo(
    element,
    { boxShadow: `0 0 0 0 ${color}` },
    {
      boxShadow: `0 0 0 12px rgba(116, 185, 255, 0)`,
      duration: 1.4,
      repeat: -1,
      ease: 'power1.inOut',
    },
  );
  return () => tl.kill();
}

export function animateLoadingFade(element: HTMLElement): () => void {
  const tl = gsap.to(element, {
    opacity: 1,
    duration: 0.3,
    ease: 'power1.out',
  });
  return () => tl.kill();
}

export function animateProgressBar(bar: HTMLElement, targetPercent: number, duration = 0.8): void {
  gsap.to(bar, {
    width: `${targetPercent}%`,
    duration,
    ease: 'power2.out',
  });
}
