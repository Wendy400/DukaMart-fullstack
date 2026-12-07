
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {

  // Load saved cart items when the application starts
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('dukamart-cart');

    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Save cart items whenever the cart changes
  useEffect(() => {
    localStorage.setItem('dukamart-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Add a product to the cart
  function addToCart(product) {
    setCartItems((currentItems) => {

      const existingItem = currentItems.find(
        (item) => String(item.id) === String(product.id)
      );

      const stock = Number(product.stock) || 0;

      // Do not add products that are out of stock
      if (stock <= 0) return currentItems;

      if (existingItem) {

        // Do not exceed available stock
        if (existingItem.quantity >= stock) {
          return currentItems;
        }

        return currentItems.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      // Add a new product to the cart
      return [
        ...currentItems,
        { ...product, quantity: 1 },
      ];
    });
  }

  // Remove a product from the cart
  function removeFromCart(id) {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => String(item.id) !== String(id)
      )
    );
  }

  // Update product quantity
  function updateQuantity(id, quantity) {
    setCartItems((currentItems) =>
      currentItems.map((item) => {
        if (String(item.id) !== String(id)) return item;

        const stock = Number(item.stock) || 0;
        const newQuantity = Math.max(
          1,
          Math.min(Number(quantity), stock)
        );

        return { ...item, quantity: newQuantity };
      })
    );
  }

  // Calculate total number of items in the cart
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate total price
  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  // Empty the cart
  function clearCart() {
    setCartItems([]);
  }

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// Custom hook for accessing cart functionality
export function useCartContext() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      'useCartContext must be used within a CartProvider'
    );
  }

  return context;
}
