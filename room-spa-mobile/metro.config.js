const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Ensure Metro can resolve modules properly
config.resolver = {
  ...config.resolver,
  extraNodeModules: new Proxy({}, {
    get: (target, name) => {
      return path.join(process.cwd(), `node_modules/${name}`)
    }
  }),
  resolverMainFields: ['react-native', 'browser', 'main'],
  disableHierarchicalLookup: false,
};

// Add additional watch folders to ensure all dependencies are properly watched
config.watchFolders = [
  path.resolve(__dirname, 'node_modules')
];

module.exports = withNativeWind(config, { input: './global.css' })