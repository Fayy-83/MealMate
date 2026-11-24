import { test, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import RecipeImage from './RecipeImage.jsx';

test("shows the recipe's photo when it has one", () => {
  const { container } = render(
    <RecipeImage recipe={{ image_url: 'https://images.example.com/pasta.jpg' }} />
  );

  expect(container.querySelector('img')).toHaveAttribute(
    'src',
    'https://images.example.com/pasta.jpg'
  );
  expect(container.querySelector('.recipe-image-empty')).not.toBeInTheDocument();
});

test('shows the placeholder when the recipe has no photo', () => {
  const { container } = render(<RecipeImage recipe={{ image_url: null }} />);

  expect(container.querySelector('img')).not.toBeInTheDocument();
  expect(container.querySelector('.recipe-image-empty')).toBeInTheDocument();
});

test("shows the placeholder instead of a broken picture when the photo won't load", () => {
  const { container } = render(
    <RecipeImage recipe={{ image_url: 'https://images.example.com/deleted.jpg' }} />
  );

  // Pretend the browser couldn't load the photo
  fireEvent.error(container.querySelector('img'));

  expect(container.querySelector('img')).not.toBeInTheDocument();
  expect(container.querySelector('.recipe-image-empty')).toBeInTheDocument();
});
