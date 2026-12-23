// Client half of dsh-visual-explainer: lets the generated 780px SVG cards use
// the full chat column instead of the host's small inline cap (640x360).
// Scoped to files under a "visuals" directory so ordinary chat images keep
// the host's own presentation.
window.__ModuleLoader__.load({
  id: '@local/dsh-visual-explainer',
  factory() {
    const CSS = `
button[class*="imageButton"] > img[class*="image"][src*="visuals"] {
  max-width: min(100%, 780px);
  max-height: none;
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
