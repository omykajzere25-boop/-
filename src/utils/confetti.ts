export function launchConfetti(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const symbols = ['🎉', '✨', '🎓', '⭐'];
  for (let n = 0; n < 26; n++) {
    const el = document.createElement('i');
    el.className = 'confetti-piece';
    el.textContent = symbols[n % symbols.length];
    el.style.left = `${Math.random() * 100}vw`;
    el.style.animationDelay = `${Math.random() * 0.45}s`;
    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 2400);
  }
}
