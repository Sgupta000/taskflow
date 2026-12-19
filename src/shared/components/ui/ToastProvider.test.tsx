import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from './ToastProvider';

function ToastTrigger() {
  const { addToast } = useToast();
  return (
    <button
      type="button"
      onClick={() => {
        addToast({ title: 'Task saved', variant: 'success', durationMs: 2000 });
      }}
    >
      Show Toast
    </button>
  );
}

describe('ToastProvider', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a toast notification and allows manual dismissal', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Show Toast' }));
    expect(screen.getByText('Task saved')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /dismiss notification/i }));
    expect(screen.queryByText('Task saved')).not.toBeInTheDocument();
  });

  it('auto-dismisses a toast after durationMs elapses', () => {
    vi.useFakeTimers();

    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );

    act(() => {
      screen.getByRole('button', { name: 'Show Toast' }).click();
    });
    expect(screen.getByText('Task saved')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2100);
    });
    expect(screen.queryByText('Task saved')).not.toBeInTheDocument();
  });
});
