const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname)
config.resolver.assetExts.push('csv');
config.resolver.assetExts.push('tflite');


module.exports = withNativeWind(config, { input: './app/global.css' })