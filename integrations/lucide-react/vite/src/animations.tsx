import type { ElementType } from 'react';
import { Camera, PenTool, Wifi, type LucideProps, type LucideShapeRenderer } from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

// The examples of docs/guide/react/advanced/animations.md. Keep them the same.

export function ShutterIcon(props: LucideProps) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <Camera {...props} />;

  return (
    <Camera
      {...props}
      renderShape={({ tag, props }) => {
        if (tag !== 'circle') return undefined;
        return (
          <motion.circle
            {...props}
            animate={{ scale: [1, 0.6, 1] }}
            transition={{ duration: 0.4 }}
          />
        );
      }}
    />
  );
}

export const BouncingLens = (props: LucideProps) => (
  <Camera
    {...props}
    renderShape={(shape) => {
      if (shape.tag !== 'circle') return undefined;
      return <motion.g animate={{ y: [0, -2, 0] }}>{shape.element}</motion.g>;
    }}
  />
);

const drawShape: LucideShapeRenderer = ({ tag, props, index }) => {
  const MotionShape = motion[tag] as ElementType;

  return (
    <MotionShape
      {...props}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
    />
  );
};

export const DrawnPenTool = (props: LucideProps) => (
  <PenTool
    {...props}
    renderShape={drawShape}
  />
);

const wave: Variants = {
  pulse: (distance: number) => ({
    opacity: [1, 0.3, 1],
    transition: { duration: 1.2, delay: distance * 0.2, repeat: Infinity },
  }),
};

export const PulsingWifi = (props: LucideProps) => (
  <Wifi
    {...props}
    renderShape={({ tag, props, index }) => {
      // The first shape is the dot. The waves follow from the outside in.
      if (tag !== 'path' || index === 0) return undefined;
      return (
        <motion.path
          {...props}
          variants={wave}
          custom={3 - index}
          animate="pulse"
        />
      );
    }}
  />
);

const MotionCamera = motion.create(Camera, { type: 'svg' });

export const TiltingCamera = () => (
  <MotionCamera
    data-testid="tilting-camera"
    size={48}
    animate={{ rotate: 12 }}
    transition={{ duration: 0.2 }}
  />
);
