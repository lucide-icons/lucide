import { AppRegistry } from 'react-native';
import SubpathIcons from './src/SubpathIcons';

// A second app that never touches the package's root entry, so its bundle shows
// what an app pays when it imports icons one by one.
AppRegistry.registerComponent('LucideSubpaths', () => SubpathIcons);
