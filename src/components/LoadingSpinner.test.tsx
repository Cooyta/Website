import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from './LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders with default props', () => {
    render(<LoadingSpinner />);
    // Since the icon is mocked as a string, look for the container div
    const container = screen.getByText('MockedIcon').parentElement;
    expect(container).toBeInTheDocument();
    expect(container).toHaveClass('flex', 'flex-col', 'items-center', 'justify-center');
  });

  it('renders with custom size', () => {
    render(<LoadingSpinner size="lg" />);
    const container = screen.getByText('MockedIcon').parentElement;
    expect(container).toBeInTheDocument();
    // The icon should have lg classes
    const icon = screen.getByText('MockedIcon');
    expect(icon).toHaveClass('h-12', 'w-12'); // lg size
  });

  it('renders with custom className', () => {
    render(<LoadingSpinner className="custom-class" />);
    const container = screen.getByText('MockedIcon').parentElement;
    expect(container).toHaveClass('custom-class');
  });

  it('renders with text when provided', () => {
    render(<LoadingSpinner text="Loading..." />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});