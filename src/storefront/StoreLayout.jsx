
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import StoreSidebar from './components/StoreSidebar.jsx';
import StoreNavbar from './components/StoreNavbar.jsx';
import './Storefront.css';

export default function StoreLayout() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="store-layout">

      <StoreSidebar />

      <div className="store-content">

        <StoreNavbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        <main className="store-main">
          <Outlet context={{ searchTerm, setSearchTerm }} />
        </main>

      </div>

    </div>
  );
}
