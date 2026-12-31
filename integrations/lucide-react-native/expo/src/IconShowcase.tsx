import {
  Camera,
  Circle,
  Droplet,
  Edit2,
  House,
  Icon,
  LucideProvider,
  Pen,
  type LucideIconNode,
} from 'lucide-react-native';
import { View } from 'react-native';

const customIconNode: LucideIconNode[] = [['path', { d: 'M4 12h16', key: 'line' }]];

export default function IconShowcase({ onPress }: { onPress?: () => void }) {
  return (
    <View>
      <Camera testID="static-icon" />
      <Droplet
        testID="custom-icon"
        color="red"
        size={48}
        strokeWidth={4}
        absoluteStrokeWidth
      />
      <LucideProvider
        color="purple"
        size={32}
        strokeWidth={3}
      >
        <House testID="provider-icon" />
      </LucideProvider>
      <Pen testID="alias-icon" />
      <Edit2 testID="canonical-icon" />
      <Icon
        testID="icon-node-icon"
        iconNode={customIconNode}
      />
      <Circle
        testID="labelled-icon"
        aria-label="Labelled circle"
      />
      <Circle
        testID="non-scaling-icon"
        size={48}
        nonScalingStroke
      />
      <Camera
        testID="pressable-icon"
        onPress={onPress}
      />
    </View>
  );
}
