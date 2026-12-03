// Fadeword input: physical keyboard, one handler for keys and clicks.
export function attachInput(onLetter, onEnter) {
  window.addEventListener('keydown', (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === 'Enter') { onEnter(); return; }
    if (/^[a-zA-Z]$/.test(ev.key)) {
      ev.preventDefault();
      onLetter(ev.key.toUpperCase());
    }
  });
}







