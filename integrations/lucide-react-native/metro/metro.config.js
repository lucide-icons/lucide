import path from 'node:path';
import { getDefaultConfig, mergeConfig } from '@react-native/metro-config';

const projectRoot = import.meta.dirname;
const workspaceRoot = path.resolve(projectRoot, '../../..');
const appPath = path.join(projectRoot, 'src/index.ts');

// In an installed app these are peer dependencies with a single copy. Here lucide-react-native is
// linked from the workspace and would find its own copies, so resolve them from the app.
const appPackages = /^(react|react-native|react-native-svg)(\/|$)/;

export default mergeConfig(getDefaultConfig(projectRoot), {
  // pnpm links lucide-react-native and every dependency to a directory outside of this project.
  watchFolders: [
    path.join(workspaceRoot, 'node_modules'),
    path.join(workspaceRoot, 'packages/lucide-react-native'),
  ],
  resolver: {
    resolveRequest: (context, moduleName, platform) =>
      context.resolveRequest(
        appPackages.test(moduleName) ? { ...context, originModulePath: appPath } : context,
        moduleName,
        platform,
      ),
  },
});
