import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { ImagePreview } from '../src/components/ImagePreview';

describe('ImagePreview', () => {
  it('should render image with src', () => {
    render(
      <ImagePreview src="https://example.com/image.png" alt="Test image" onClose={() => {}} />
    );

    const img = screen.getByAltText('Test image');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'https://example.com/image.png');
  });

  it('should render close button', () => {
    render(
      <ImagePreview src="https://example.com/image.png" onClose={() => {}} />
    );

    expect(screen.getByText('✕')).toBeInTheDocument();
  });

  it('should call onClose when close button clicked', () => {
    const onClose = vi.fn();
    render(
      <ImagePreview src="https://example.com/image.png" onClose={onClose} />
    );

    screen.getByText('✕').click();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when overlay clicked', () => {
    const onClose = vi.fn();
    const { container } = render(
      <ImagePreview src="https://example.com/image.png" onClose={onClose} />
    );

    const overlay = container.querySelector('.bl-image-preview-overlay');
    overlay?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
