import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from './Input';

describe('Input', () => {
  it('associates label and helper text with the input', () => {
    render(<Input label="Task title" helperText="Keep it concise" />);

    const input = screen.getByLabelText('Task title');
    expect(input).toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText('Keep it concise')).toBeInTheDocument();
  });

  it('marks input invalid and links error alert via aria-describedby', () => {
    render(<Input label="Task title" error="Title is required" helperText="Hidden helper" />);

    const input = screen.getByLabelText('Task title');
    const error = screen.getByRole('alert');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', error.id);
    expect(error).toHaveTextContent('Title is required');
    expect(screen.queryByText('Hidden helper')).not.toBeInTheDocument();
  });
});
