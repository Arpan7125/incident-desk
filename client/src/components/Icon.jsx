// Each icon is a 24x24 outline drawn with SVG path commands.
const PATHS = {
  plus: 'M12 5v14M5 12h14',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4',
  back: 'M19 12H5M11 6l-6 6 6 6',
  alert: 'M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01',
};

/** Decorative only: the text next to it carries the meaning, so it is hidden from screen readers. */
export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
