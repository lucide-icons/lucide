import { BouncingLens, DrawnPenTool, PulsingWifi, ShutterIcon, TiltingCamera } from './animations';
import IconShowcase from './IconShowcase';

export default function App() {
  return (
    <>
      <IconShowcase />
      <section aria-label="Animated icons">
        <ShutterIcon data-testid="shutter" />
        <BouncingLens data-testid="bouncing-lens" />
        <DrawnPenTool data-testid="drawn-pen-tool" />
        <PulsingWifi data-testid="pulsing-wifi" />
        <TiltingCamera />
      </section>
    </>
  );
}
