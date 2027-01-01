// The colour the page sits on, after circle.com/cross-chain-transfer-protocol: clear at the top,
// tinting from the lower half of the hero, then deepening steadily toward the foot. Same colours as the
// live PageGlow (green left, blue right, a blue-gray wash), sized in percent so they stretch with
// the page instead of sitting as fixed-size patches near the bottom. The footer stays
// white, so the deepest part shows just above it.
export default function PageGlow() {
  return (
    <div
      className="pointer-events-none absolute inset-0 -z-10"
      aria-hidden="true"
      style={{
        backgroundImage: [
          // green, low left, wide enough to reach past the middle
          'radial-gradient(95% 95% at 0% 100%, rgba(16, 185, 129, 0.22), transparent 76%)',
          // blue, low right, reaching a little higher than the green
          'radial-gradient(100% 100% at 100% 100%, rgba(59, 130, 246, 0.28), transparent 78%)',
          // a teal between the two at the foot, so the sides meet without a pale gap
          'radial-gradient(75% 50% at 50% 100%, rgba(45, 160, 190, 0.2), transparent 85%)',
          // the wash: clear at the top of the hero, starting in its lower half, deepest at the foot
          'linear-gradient(to bottom, rgba(99, 132, 220, 0) 0%, rgba(99, 132, 220, 0) 3%, rgba(99, 132, 220, 0.07) 10%, rgba(99, 132, 220, 0.11) 20%, rgba(99, 132, 220, 0.15) 50%, rgba(99, 132, 220, 0.22) 75%, rgba(99, 132, 220, 0.3) 100%)',
        ].join(', '),
      }}
    />
  );
}
