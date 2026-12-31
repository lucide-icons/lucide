import Camera from 'lucide-react-native/icons/camera';
// An alias: its module only exists because the build emits runtime files for aliases (#5043).
import Trash2 from 'lucide-react-native/icons/trash-2';

export default function SubpathIcons() {
  return (
    <>
      <Camera testID="subpath-icon" />
      <Trash2 testID="alias-subpath-icon" />
    </>
  );
}
