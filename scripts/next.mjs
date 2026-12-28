// Node 25 may expose a partial localStorage global when no storage file is
// configured. Next's type-checking runtime assumes that getItem is available.
if (Number(process.versions.node.split(".")[0]) >= 25) {
  const nodeOptions = process.env.NODE_OPTIONS ?? "";
  if (!nodeOptions.includes("--no-experimental-webstorage")) {
    process.env.NODE_OPTIONS = `${nodeOptions} --no-experimental-webstorage`.trim();
  }

  try {
    const storage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    if (storage?.configurable) {
      delete globalThis.localStorage;
    }
  } catch {
    // Continue without the optional Node Web Storage global.
  }
}

await import("../node_modules/next/dist/bin/next");
