import { useContext } from 'react';
import { Route, Routes } from 'react-router-dom';
import SideBar from './components/SideBar.jsx';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import AddProducts from './pages/AddProducts.jsx';
import EditProducts from './pages/EditProducts.jsx';

import StoreLayout from './storefront/StoreLayout.jsx';
import StoreHome from './storefront/pages/StoreHome.jsx';
import Shop from './storefront/pages/Shop.jsx';
import Cart from './storefront/pages/Cart.jsx';
import Checkout from "./storefront/pages/Checkout";
import { ThemeContext } from './context/ThemeContext.jsx';
import './App.css';


// Admin layout
function AdminLayout() {
  const { theme } = useContext(ThemeContext);

  return (
    <div className={`app-shell ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
      <SideBar />

      <main className="flex-1 pt-9 px-9">
        <Outlet />
      </main>
    </div>
  );
}




export default function App() {

  return (

    <Routes>
      {/* Admin routes */}
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/new" element={<AddProducts />} />
      <Route path="/products/:id/edit" element={<EditProducts />} />

      {/* Customer storefront routes */}
      <Route path="/store" element={<StoreLayout />}>
        <Route index element={<StoreHome />} />
        <Route path="shop" element={<Shop />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
      </Route>
    </Routes>


  );
}
