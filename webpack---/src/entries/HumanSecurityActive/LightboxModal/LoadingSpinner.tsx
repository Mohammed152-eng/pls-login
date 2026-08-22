import './LoadingSpinner.css';

import * as React from 'react';

const LoadingSpinner = (): React.ReactElement<
  React.ComponentProps<React.ElementType>
> => (
  <div className="Spinner" aria-busy="true">
    <svg
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className="Spinner-svg"
    >
      <ellipse cx="12" cy="12" rx="10" ry="10" className="Spinner-ellipse" />
    </svg>
  </div>
);

export default LoadingSpinner;
