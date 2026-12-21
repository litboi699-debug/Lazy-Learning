// Shared defaults. Override only the fields that differ for a content type.
const readerDefaults = {
  layout: 'split',
  mode: 'practice',
  tools: { highlight:true, clear:true, fold:true, delete:true, copy:true, summary:true },
  timing: { fold:550, delete:750, restore:450, hover:350, doubleTap:420, toast:3200 },
  popup: { gap:7, edge:8 },
  voice: { enabled:false, rate:1 }
};

const contentTypes = {
  cambridge: {},
  drill: { layout:'stacked' }
};

// Optional exceptions keyed by book/test/passage. No changes to source text.
const passageOverrides = {
  // '15/1/1': { layout:'equal', timing:{ fold:600 } }
};

function readerSettings(type, key) {
  const settings = {};
  for (const layer of [readerDefaults, typeof approvedSettings === "undefined" ? {} : approvedSettings, Object.hasOwn(contentTypes,type) ? contentTypes[type] : {}, passageOverrides[key] || {}]) {
    for (const [name,value] of Object.entries(layer)) {
      settings[name] = typeof value === 'object' ? {...settings[name], ...value} : value;
    }
  }
  return settings;
}
