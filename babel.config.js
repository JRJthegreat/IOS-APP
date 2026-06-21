// NativeWind v4 requires Babel. babel-preset-expo still auto-applies React
// Compiler (from app.json `experiments.reactCompiler`) and Reanimated 4 bundles
// its own worklets plugin — do NOT add react-native-worklets/plugin here.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
