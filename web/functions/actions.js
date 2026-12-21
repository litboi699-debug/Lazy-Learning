const actions = new Map();
function registerAction(name, run, available = () => true) {
  if (actions.has(name)) throw new Error('Duplicate reading action: ' + name);
  actions.set(name, {run, available});
}
function canRun(name, p) {
  return toolEnabled(settings, name) && !!actions.get(name)?.available(p);
}
toolbar.addEventListener('click', event => {
  const name = event.target.closest('[data-action]')?.dataset.action;
  if (selection && canRun(name, selection.p)) actions.get(name).run(selection);
});
