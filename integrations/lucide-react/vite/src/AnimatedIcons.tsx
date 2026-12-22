import { Camera, Check, Heart, Wifi, type LucideShapeRenderer } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

/** Animates one shape and keeps the others. */
export function ShutterIcon() {
  if (useReducedMotion()) return <Camera />;

  return (
    <Camera
      data-testid="shutter-icon"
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

/** Draws the lines of any icon, one shape after another. */
export const draw: LucideShapeRenderer = ({ tag, props, index }) => {
  const Shape = motion[tag];
  const delay = index * 0.08;

  return (
    <Shape
      {...props}
      initial={{ pathLength: 0, pathSpacing: 1, opacity: 0 }}
      animate={{ pathLength: 1, pathSpacing: 1, opacity: 1 }}
      transition={{
        pathLength: { duration: 0.5, delay, ease: 'easeInOut' },
        opacity: { duration: 0.01, delay },
      }}
    />
  );
};

/** Wraps the original shapes. */
export function HeartbeatIcon() {
  return (
    <Heart
      data-testid="heartbeat-icon"
      renderShape={(shape) => (
        <motion.g
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity }}
        >
          {shape.element}
        </motion.g>
      )}
    />
  );
}

const MotionWifi = motion.create(Wifi, { type: 'svg' });

/** Animates the shapes when the icon is hovered. */
export function SignalIcon() {
  return (
    <MotionWifi
      data-testid="signal-icon"
      initial="idle"
      whileHover="active"
      renderShape={({ tag, props, index }) => {
        if (tag !== 'path' || index === 0) return undefined;

        return (
          <motion.path
            {...props}
            variants={{
              idle: { opacity: 0.3 },
              active: {
                opacity: [0.3, 1, 0.3],
                transition: { delay: (3 - index) * 0.15, duration: 1, repeat: Infinity },
              },
            }}
          />
        );
      }}
    />
  );
}

const MotionCamera = motion.create(Camera, { type: 'svg' });

/** Animates the whole icon. */
export function ZoomIcon() {
  return (
    <MotionCamera
      data-testid="zoom-icon"
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.9 }}
    />
  );
}

export default function AnimatedIcons() {
  return (
    <section aria-label="Animated icons">
      <ShutterIcon />
      <Check
        nonScalingStroke={false}
        renderShape={draw}
      />
      <HeartbeatIcon />
      <SignalIcon />
      <ZoomIcon />
    </section>
  );
}
