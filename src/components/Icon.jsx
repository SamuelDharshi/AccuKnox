const paths = {
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4',
  reset: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5',
  chart: 'M5 20v-5M11 20v-8M17 20V9M4 11l6-5 4 2 6-5',
  pause: 'M9 5v14M15 5v14',
  play: 'M8 5l11 7-11 7Z',
};

export default function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
