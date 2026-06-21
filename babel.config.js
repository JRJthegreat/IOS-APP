// NativeWind v4 requires Babel. babel-preset-expo still auto-applies React
// Compiler (from app.json `experiments.reactCompiler`) and Reanimated 4 bundles
// its own worklets plugin — do NOT add react-native-worklets/plugin here.

// Web-only hazard: `zustand/middleware` pulls zustand's ESM `middleware.mjs`,
// which contains `import.meta.env`. Metro serves the WEB bundle as a *classic*
// script, so a single literal `import.meta` token makes the browser reject the
// entire bundle at parse time ("Cannot use 'import.meta' outside a module") and
// nothing mounts. zustand's are the only real `import.meta` usages in our graph,
// so we rewrite the node to a harmless object. No-op on native (which resolves
// zustand to its CommonJS build that uses process.env instead).
function inlineImportMeta({ types: t }) {
  return {
    name: 'inline-import-meta',
    visitor: {
      MetaProperty(path) {
        const { meta, property } = path.node;
        if (meta && meta.name === 'import' && property && property.name === 'meta') {
          path.replaceWith(
            t.objectExpression([t.objectProperty(t.identifier('env'), t.objectExpression([]))]),
          );
        }
      },
    },
  };
}

module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
    plugins: [inlineImportMeta],
  };
};
