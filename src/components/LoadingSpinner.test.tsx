import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from './LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders with default props', () => {
    const { container } = render(<LoadingSpinner />);
    const spinnerContainer = container.firstElementChild;
    expect(spinnerContainer).toBeInTheDocument();
    expect(spinnerContainer).toHaveClass('flex', 'flex-col', 'items-center', 'justify-center');
  });

  it('renders with custom size', () => {
    const { container } = render(<LoadingSpinner size="lg" />);
    const spinnerIcon = container.querySelector('svg');
    expect(spinnerIcon).toBeInTheDocument();
    expect(spinnerIcon).toHaveClass('h-12', 'w-12');
  });

  it('renders with custom className', () => {
    const { container } = render(<LoadingSpinner className="custom-class" />);
    expect(container.firstElementChild).toHaveClass('custom-class');
  });

  it('renders with text when provided', () => {
    render(<LoadingSpinner text="Loading..." />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
