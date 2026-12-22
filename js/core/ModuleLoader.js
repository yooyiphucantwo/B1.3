export async function loadModules(moduleList) {
  const entries = Object.entries(moduleList);
  const results = await Promise.all(entries.map(async ([name, load]) => {
    if (typeof load !== "function") throw new TypeError(`Module loader: '${name}' must be a loader function.`);
    return [name, await load()];
  }));
  return Object.fromEntries(results);
}
