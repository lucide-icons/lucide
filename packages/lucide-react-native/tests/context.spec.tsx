import { cleanup, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { House, LucideProvider } from '../src/lucide-react-native';

vi.mock('react-native-svg');

describe('Using LucideProvider', () => {
  it('should render the icon with LucideProvider', () => {
    cleanup();
    const { container } = render(
      <LucideProvider>
        <House />
      </LucideProvider>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('should render the icon with LucideProvider and custom strokeWidth', () => {
    cleanup();
    const testId = 'house-icon';
    const { getByTestId } = render(
      <LucideProvider
        size={48}
        color="red"
        strokeWidth={4}
      >
        <House testID={testId} />
      </LucideProvider>,
    );

    const IconComponent = getByTestId(testId);

    expect(IconComponent).toHaveAttribute('width', '48');
    expect(IconComponent).toHaveAttribute('height', '48');
    expect(IconComponent).toHaveAttribute('stroke', 'red');
    expect(IconComponent).toHaveAttribute('stroke-width', '4');
  });

  it("should override the provider's global props when passing props to the icon", () => {
    cleanup();
    const { container } = render(
      <LucideProvider
        size={48}
        color="red"
        strokeWidth={4}
      >
        <House
          size={32}
          color="blue"
          strokeWidth={3}
        />
      </LucideProvider>,
    );

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('width', '32');
    expect(IconComponent).toHaveAttribute('height', '32');
    expect(IconComponent).toHaveAttribute('stroke', 'blue');
    expect(IconComponent).toHaveAttribute('stroke-width', '3');
    expect(IconComponent).toHaveAttribute('stroke-width', '3');
  });
  it('should merge provider and icon className values', () => {
    cleanup();
    const testId = 'house-icon';
    const { getByTestId } = render(
      <LucideProvider className="provider-class">
        <House
          testID={testId}
          className="icon-class"
        />
      </LucideProvider>,
    );

    expect(getByTestId(testId)).toHaveAttribute(
      'class',
      'lucide lucide-house lucide-home provider-class icon-class',
    );
  });

  it('should replace the lucide class with defaultClass', () => {
    const { container } = render(
      <div>
        <House
          defaultClass="icon"
          className="own"
        />
        <House defaultClass="" />
      </div>,
    );
    const icons = [...container.querySelectorAll('svg')];

    expect(icons.map((icon) => icon.getAttribute('class'))).toEqual([
      'icon lucide-house lucide-home own',
      'lucide-house lucide-home',
    ]);
    expect(icons[0]).not.toHaveAttribute('defaultclass');
  });

  it('should use defaultClass from the provider unless the icon sets it', () => {
    const { container } = render(
      <LucideProvider defaultClass="provider-icon">
        <House />
        <House defaultClass="icon" />
      </LucideProvider>,
    );
    const icons = [...container.querySelectorAll('svg')];

    expect(icons.map((icon) => icon.getAttribute('class'))).toEqual([
      'provider-icon lucide-house lucide-home',
      'icon lucide-house lucide-home',
    ]);
  });
});
