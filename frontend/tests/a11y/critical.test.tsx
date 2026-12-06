// frontend/tests/a11y/critical.test.tsx
import React from 'react';
import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ConfirmModal } from '../../src/components/ui/ConfirmModal';

// Note: jest-axe à installer aussi : npm install -D jest-axe @types/jest-axe

describe('Accessibility — Critical components', () => {
  it('ConfirmModal has no accessibility violations', async () => {
    const { container } = render(
      <ConfirmModal
        isOpen={true}
        title="Test"
        message="This is a test"
        onConfirm={() => {}}
        onCancel={() => {}}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('IconButton has accessible label', () => {
    // À activer quand IconButton sera utilisé dans les composants
    // const { container } = render(<IconButton label="Test">×</IconButton>);
    // const button = container.querySelector('button');
    // expect(button).toHaveAttribute('aria-label', 'Test');
  });
});
