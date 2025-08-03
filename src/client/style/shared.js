import styled from "styled-components";

// centered flex container spanning the full grid width with top margin
export const FullWidthRow = styled.div`
  grid-column: 1 / -1;
  margin-top: 1.5em;
  display: flex;
  justify-content: center;
`;

// responsive container that centers and scrolls a wide table if needed
export const StyledTableWrapper = styled.div`
  margin: 2rem auto;
  max-width: 1000px;
  overflow-x: auto;
`;

// styled, responsive table with soft borders, hover effects, and link styling
export const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  border-radius: 6px;
  overflow: hidden;
  font-size: 0.95rem;

  th {
    background-color: #dbe4dc;
    text-align: left;
    padding: 0.75em 1em;
    color: #2f3e46;
    font-weight: 600;
  }

  td {
    padding: 0.75em 1em;
    border-top: 1px solid #eee;
    color: #333;
  }

  tr:hover {
    background-color: #f9f9f9;
  }

  a {
    color: #4b0082;
    text-decoration: none;
    font-weight: 500;

    &:hover {
      text-decoration: underline;
    }
  }
`;

// two-column grid layout for label–value pairs with consistent spacing and alignment
export const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  row-gap: 1rem;
  column-gap: 1.5rem;
  align-items: center;
  width: 100%;
  max-width: 500px;
`;

// bold, right-aligned label styled for use in forms or info grids
export const Label = styled.div`
  font-weight: 600;
  color: #2f3e46;
  text-align: right;
`;

// styled text block for displaying corresponding form or info values
export const Value = styled.div`
  font-size: 1rem;
  color: #333;
  overflow-wrap: break-word;
`;

// vertically spaced grid layout for stacking form elements
export const FormBase = styled.form`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
`;

// bold label styled for use above inputs in a form
export const FormLabel = styled.label`
  font-weight: 600;
  color: #2f3e46;
`;

// clean, responsive input field with hover and focus styling
export const FormInput = styled.input`
  width: 100%;
  padding: 0.75em 1em;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 6px;
  background-color: #f8f9fa;

  &:focus {
    outline: none;
    border-color: #6495ed;
    background-color: #fff;
  }
`;

// full-width button with a dark background and hover effect for form submissions
export const FormButton = styled.button`
  width: 100%;
  background: #2f3e46;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.85em;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease-in-out;

  &:hover {
    background: #3e535b;
  }
`;

// reusable dark-themed button with hover interaction for actions
export const ActionButton = styled.button`
  background: #2f3e46;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.85em;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease-in-out;

  &:hover {
    background: #3e535b;
  }
`;

// container that centers its content both vertically and horizontally within the main grid area
export const CenteredCard = styled.div`
  grid-area: main;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;

  @media (min-height: 500px) {
    min-height: calc(100vh - 80px); /* leave space for header */
  }
`;

// visually elevated card layout for wrapping forms with padding and rounded corners
export const FormCard = styled.div`
  background: white;
  padding: 3rem 3rem 2rem;
  border-radius: 12px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
  width: 100%;
  max-width: 480px;
`;
