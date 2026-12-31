import { useState } from 'react';
import { Text, View } from 'react-native';
import {
  Camera,
  Circle,
  Droplet,
  Edit2,
  House,
  Icon,
  LucideProvider,
  type LucideIconNode,
  Pen,
} from 'lucide-react-native';
import { Heart } from 'lucide-react-native/icons';
import Star from 'lucide-react-native/icons/star';

const customIconNode: LucideIconNode[] = [['path', { d: 'M4 12h16' }]];

export default function IconShowcase() {
  const [presses, setPresses] = useState(0);

  return (
    <View aria-label="Lucide integration">
      <Camera testID="static-icon" />
      <Droplet
        testID="custom-icon"
        color="red"
        size={48}
        strokeWidth={4}
        nonScalingStroke
      />
      <LucideProvider
        color="purple"
        size={32}
        strokeWidth={3}
      >
        <House testID="provider-icon" />
      </LucideProvider>
      <Heart testID="icons-entry-icon" />
      <Star testID="subpath-icon" />
      <Pen testID="canonical-icon" />
      <Edit2 testID="alias-icon" />
      <Icon
        testID="icon-node-icon"
        iconNode={customIconNode}
      />
      <Circle
        aria-label="Labelled circle"
        testID="labelled-icon"
      />
      <Circle
        fill="green"
        testID="pressable-icon"
        onPress={() => setPresses((count) => count + 1)}
      />
      <Text testID="presses">{presses}</Text>
    </View>
  );
}
