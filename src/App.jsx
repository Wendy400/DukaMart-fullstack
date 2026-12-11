import { useContext } from 'react';
import { Route, Routes, Outlet } from 'react-router-dom';
import SideBar from './components/SideBar.jsx';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import AddProducts from './pages/AddProducts.jsx';
import EditProducts from './pages/EditProducts.jsx';
import Orders from "./pages/Orders";

import StoreLayout from './storefront/StoreLayout.jsx';
import StoreHome from './storefront/pages/StoreHome.jsx';
import Shop from './storefront/pages/Shop.jsx';
import Cart from './storefront/pages/Cart.jsx';
import Checkout from "./storefront/pages/Checkout";
import OrderSuccess from "./storefront/pages/OrderSuccess";
import CustomerOrders from './storefront/pages/CustomerOrders.jsx';
import CustomerAccount from './storefront/pages/CustomerAccount.jsx';
import StoreContact from './storefront/pages/StoreContact.jsx';

import Register from './auth/Register.jsx';
import Login from './auth/Login.jsx';
import RequireRole from './auth/RequireRole.jsx';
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
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Admin routes */}
      <Route element={<RequireRole role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/new" element={<AddProducts />} />
          <Route path="/products/:id/edit" element={<EditProducts />} />
          <Route path="/orders" element={<Orders />} />
        </Route>
      </Route>


      {/* Customer storefront routes */}
      <Route path="/store" element={<StoreLayout />}>
        <Route index element={<StoreHome />} />
        <Route path="shop" element={<Shop />} />
        <Route path="cart" element={<Cart />} />
        <Route element={<RequireRole role="authenticated" />}>
          <Route path="checkout" element={<Checkout />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="account" element={<CustomerAccount />} />
          <Route path="order-success" element={<OrderSuccess />} />
          <Route path="order-success/:orderId" element={<OrderSuccess />} />
        </Route>
        <Route path="contact" element={<StoreContact />} />
      </Route>
    </Routes>


  );
}
