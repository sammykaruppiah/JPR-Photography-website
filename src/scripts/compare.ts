/** Ground-vs-sky comparison slider (keyboard accessible: it is a real range input). */
export default function init(root: HTMLElement) {
  const range = root.querySelector<HTMLInputElement>('input[type="range"]')!;
  const set = () => root.style.setProperty('--pos', range.value + '%');
  range.addEventListener('input', set);
  set();
}
