import React from 'react';
import { Outlet } from 'react-router-dom';

export const LayoutClient: React.FC = () => {
  return (
    <div>
      <header>Client Header</header>
      <Outlet />
      <footer>Client Footer</footer>
    </div>
  );
};
