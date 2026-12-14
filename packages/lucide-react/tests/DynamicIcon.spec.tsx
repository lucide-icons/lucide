import { describe, it, expect, vi } from 'vitest';
import { act, render, waitFor, type RenderResult } from '@testing-library/react';

import DynamicIcon from '../src/DynamicIcon';

const { delayedImports, pendingImports, rejectedImports } = vi.hoisted(() => ({
  delayedImports: new Map<string, Promise<void>>(),
  pendingImports: new Map<string, Promise<unknown>>(),
  rejectedImports: new Map<string, Error>(),
}));

vi.mock('../src/dynamicIconImports', async (importOriginal) => {
  const { default: dynamicIconImports } =
    await importOriginal<typeof import('../src/dynamicIconImports')>();

  return {
    default: Object.fromEntries(
      Object.entries(dynamicIconImports).map(([name, importIcon]) => [
        name,
        () => {
          const rejectedImport = rejectedImports.get(name);

          if (rejectedImport != null) {
            const pendingImport = Promise.reject(rejectedImport);
            pendingImports.set(name, pendingImport);

            return pendingImport;
          }

          const pendingImport = (delayedImports.get(name) ?? Promise.resolve()).then(importIcon);
          pendingImports.set(name, pendingImport);

          return pendingImport;
        },
      ]),
    ),
  };
});

describe('Using DynamicIcon Component', () => {
  it('should render icon by given name', async () => {
    let container: RenderResult['container'];

    await act(async () => {
      const result = render(<DynamicIcon name="smile" />);

      container = result.container;
    });

    await waitFor(() => {
      // I'd look for a real text here that is renderer when the data loads
      expect(container.firstChild).not.toBeNull();
    });
  });

  it('should render icon by alias name', async () => {
    let container: RenderResult['container'];

    await act(async () => {
      const result = render(<DynamicIcon name="home" />);

      container = result.container;
    });

    await waitFor(() => {
      // I'd look for a real text here that is renderer when the data loads
      expect(container.firstChild).not.toBeNull();
    });
  });

  it('should render icon and match snapshot', async () => {
    const { container } = render(<DynamicIcon name="circle" />);

    expect(container.firstChild).toMatchSnapshot();
  });

  it('should adjust the style based', async () => {
    const { container } = render(
      <DynamicIcon
        name="circle"
        size={48}
        stroke="red"
        absoluteStrokeWidth
      />,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('should render fallback component while icon is loading', () => {
    const FallbackComponent = () => <span data-testid="fallback">Loading...</span>;
    const { getByTestId } = render(
      <DynamicIcon
        name="smile"
        fallback={FallbackComponent}
      />,
    );

    expect(getByTestId('fallback')).not.toBeNull();
  });

  it('should forward ref to the rendered svg element', async () => {
    const ref = { current: null as SVGSVGElement | null };

    await act(async () => {
      render(
        <DynamicIcon
          ref={ref}
          name="smile"
        />,
      );
    });

    await waitFor(() => {
      expect(ref.current).toBeInstanceOf(SVGSVGElement);
    });
  });

  it('should render the latest icon when a previous icon finishes loading later', async () => {
    let resolveCameraImport = () => {};
    delayedImports.set(
      'camera',
      new Promise((resolve) => {
        resolveCameraImport = resolve;
      }),
    );

    const { container, rerender } = render(<DynamicIcon name="camera" />);
    rerender(<DynamicIcon name="smile" />);

    await waitFor(() => {
      expect(container.firstChild).toHaveClass('lucide-smile');
    });

    await act(async () => {
      resolveCameraImport();
      await pendingImports.get('camera');
      await new Promise((resolve) => setTimeout(resolve));
    });

    expect(container.firstChild).toHaveClass('lucide-smile');
    expect(container.firstChild).not.toHaveClass('lucide-camera');
  });

  it('should log an error for an unknown name even when a fallback is provided', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const FallbackComponent = () => <span data-testid="fallback">Fallback</span>;

    try {
      const { getByTestId } = render(
        <DynamicIcon
          name={'not-a-real-icon' as never}
          fallback={FallbackComponent}
        />,
      );

      await waitFor(() => {
        expect(consoleError).toHaveBeenCalledWith(
          expect.objectContaining({
            message: '[lucide-react]: Name in Lucide DynamicIcon not found',
          }),
        );
      });

      expect(getByTestId('fallback')).not.toBeNull();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('should log an error for an unknown name when no fallback is provided', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      render(<DynamicIcon name={'not-a-real-icon' as never} />);

      await waitFor(() => {
        expect(consoleError).toHaveBeenCalled();
      });
    } finally {
      consoleError.mockRestore();
    }
  });

  it('should call onLoadError instead of logging for an unknown name', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onLoadError = vi.fn();
    const FallbackComponent = () => <span data-testid="fallback">Fallback</span>;

    try {
      const { getByTestId } = render(
        <DynamicIcon
          name={'not-a-real-icon' as never}
          fallback={FallbackComponent}
          onLoadError={onLoadError}
        />,
      );

      await waitFor(() => {
        expect(onLoadError).toHaveBeenCalledWith(
          expect.objectContaining({
            message: '[lucide-react]: Name in Lucide DynamicIcon not found',
          }),
        );
      });

      expect(getByTestId('fallback')).not.toBeNull();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('should report a rejected icon import through onLoadError', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onLoadError = vi.fn();
    const importError = new Error('Failed to load icon');
    const FallbackComponent = () => <span data-testid="fallback">Fallback</span>;
    rejectedImports.set('activity', importError);

    try {
      const { getByTestId } = render(
        <DynamicIcon
          name="activity"
          fallback={FallbackComponent}
          onLoadError={onLoadError}
        />,
      );

      await waitFor(() => {
        expect(onLoadError).toHaveBeenCalledWith(importError);
      });

      expect(getByTestId('fallback')).not.toBeNull();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      rejectedImports.delete('activity');
      consoleError.mockRestore();
    }
  });

  it('should not reload when an inline onLoadError callback changes', async () => {
    const firstOnLoadError = vi.fn();
    const secondOnLoadError = vi.fn();

    const { rerender } = render(
      <DynamicIcon
        name={'not-a-real-icon' as never}
        onLoadError={(error) => firstOnLoadError(error)}
      />,
    );

    await waitFor(() => {
      expect(firstOnLoadError).toHaveBeenCalledTimes(1);
    });

    rerender(
      <DynamicIcon
        name={'not-a-real-icon' as never}
        onLoadError={(error) => secondOnLoadError(error)}
      />,
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve));
    });

    expect(firstOnLoadError).toHaveBeenCalledTimes(1);
    expect(secondOnLoadError).not.toHaveBeenCalled();
  });

  it('should render fallback when the name changes from a valid icon to an unknown name', async () => {
    const onLoadError = vi.fn();
    const FallbackComponent = () => <span data-testid="fallback">Fallback</span>;

    const { container, getByTestId, rerender } = render(
      <DynamicIcon
        name="smile"
        fallback={FallbackComponent}
        onLoadError={onLoadError}
      />,
    );

    await waitFor(() => {
      expect(container.firstChild).toHaveClass('lucide-smile');
    });

    rerender(
      <DynamicIcon
        name={'not-a-real-icon' as never}
        fallback={FallbackComponent}
        onLoadError={onLoadError}
      />,
    );

    await waitFor(() => {
      expect(getByTestId('fallback')).not.toBeNull();
      expect(onLoadError).toHaveBeenCalled();
    });
  });
});
