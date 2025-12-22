import React from 'react';

// Mock lucide-react icon component for testing
const MockIcon = ({ className, ...props }: { className?: string; [key: string]: unknown }) =>
  React.createElement('div', { className, ...props }, 'MockedIcon');

export default MockIcon;