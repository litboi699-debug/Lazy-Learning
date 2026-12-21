// Restrictions apply equally to buttons and their handlers.
const restrictedTools = {
  exam: ['highlight','clear'],
  voice: ['highlight','clear']
};

function toolEnabled(settings, action) {
  const allowed = restrictedTools[settings.mode];
  return settings.tools[action] !== false && (!allowed || allowed.includes(action));
}
