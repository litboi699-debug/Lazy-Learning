function markSelection({p,a,b}, enabled) {
  for (let i = a; i <= b; i++) {
    if (toolEnabled(settings,'delete') && p.deleted.has(i)) continue;
    if (enabled) p.marks.add(i);
    else p.marks.delete(i);
    const node = p.nodes[i];
    node?.classList.toggle('mark', enabled && node.classList.contains('token'));
  }
  clearSelection();
  requestSave();
}
registerAction('highlight', range => markSelection(range, true));
registerAction('clear', range => markSelection(range, false));
