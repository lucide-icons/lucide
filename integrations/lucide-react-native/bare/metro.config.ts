import path from 'node:path';
import { getDefaultConfig, mergeConfig } from '@react-native/metro-config';

const projectRoot = import.meta.dirname;

// `lucide-react-native` is linked from the workspace, so Metro has to watch the repository root.
export default mergeConfig(getDefaultConfig(projectRoot), {
  watchFolders: [path.resolve(projectRoot, '../../..')],
});
