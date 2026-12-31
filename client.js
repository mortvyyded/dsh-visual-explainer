// Client half of dsh-visual-explainer: lets the generated 780px SVG cards use
// the full chat column instead of the host's small inline cap (640x360).
// Scoped by the "-dsh-visual.svg" file-name marker the host adds (works with
// any DSH_VISUALS_DIR) plus SVG files under a /visuals/ path so cards saved
// by older versions keep rendering wide without touching other images there.
window.__ModuleLoader__.load({
  id: 'dsh-visual-explainer',
  factory() {
    const CSS = `
img[src*="-dsh-visual.svg"],
img[src*="/visuals/"][src$=".svg"] {
  max-width: min(100%, 780px) !important;
  max-height: none !important;
}
`;
    return {
      inject: [],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style');
          style.dataset.dshPlugin = 'dsh-visual-explainer';
          style.textContent = CSS;
          document.head.append(style);
          return () => style.remove();
        }, 'dsh-visual-explainer: image sizing');
      },
    };
  },
});
