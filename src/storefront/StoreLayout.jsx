
import { Outlet } from 'react-router-dom';

import StoreSidebar from './components/StoreSidebar.jsx';
import StoreNavbar from './components/StoreNavbar.jsx';
import './Storefront.css';

export default function StoreLayout() {
  return (
    <div className="store-layout">

      <StoreSidebar />

      <div className="store-content">

        <StoreNavbar />

        <main className="store-main">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
