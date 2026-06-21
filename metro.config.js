const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// `input` is the Tailwind entry stylesheet (also imported in src/app/_layout.tsx).
module.exports = withNativeWind(config, { input: './src/global.css' });
