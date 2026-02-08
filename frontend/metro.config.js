const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// TanStack Query v5 uses .js extensions in its ESM imports, 
// which Metro needs help with in some configurations.
// Also enabling package exports helps resolve the "invalid package.json" warning.
// Forces Metro to use the legacy CJS builds for TanStack Query v5.
// This avoids the "Unable to resolve ./onlineManager.js" ESM errors.
config.resolver.resolverMainFields = ['react-native', 'main', 'module'];
config.resolver.unstable_enablePackageExports = false;
config.resolver.sourceExts.push('mjs', 'cjs');

module.exports = config;
