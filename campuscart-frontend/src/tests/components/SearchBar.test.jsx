// campuscart-frontend/src/tests/components/SearchBar.test.jsx

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import SearchBar from '../../components/product/SearchBar';

/**
 * Tests for the SearchBar component.
 *
 * We test BEHAVIOUR, not implementation:
 * - Does the input render?
 * - Does typing call onChange?
 * - Does the clear button appear and work?
 *
 * We do NOT test CSS or styling — that's visual regression territory.
 */
describe('SearchBar', () => {

  test('renders the search input', () => {
    render(<SearchBar value="" onChange={() => {}} />);
    const input = screen.getByPlaceholderText(/search/i);
    expect(input).toBeInTheDocument();
  });

  test('calls onChange when user types', () => {
    const handleChange = vi.fn();
    render(<SearchBar value="" onChange={handleChange} />);

    const input = screen.getByPlaceholderText(/search/i);
    fireEvent.change(input, { target: { value: 'physics' } });

    expect(handleChange).toHaveBeenCalledWith('physics');
  });

  test('shows clear button when value is not empty', () => {
    render(<SearchBar value="physics" onChange={() => {}} />);
    const clearBtn = screen.getByLabelText(/clear search/i);
    expect(clearBtn).toBeInTheDocument();
  });

  test('does not show clear button when value is empty', () => {
    render(<SearchBar value="" onChange={() => {}} />);
    const clearBtn = screen.queryByLabelText(/clear search/i);
    expect(clearBtn).not.toBeInTheDocument();
  });

  test('calls onChange with empty string when clear is clicked', () => {
    const handleChange = vi.fn();
    render(<SearchBar value="physics" onChange={handleChange} />);

    const clearBtn = screen.getByLabelText(/clear search/i);
    fireEvent.click(clearBtn);

    expect(handleChange).toHaveBeenCalledWith('');
  });
});