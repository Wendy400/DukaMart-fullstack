
const ORDER_API_URL = "http://127.0.0.1:8000/api/orders/";

// Function to submit a customer order to Django
export async function createOrder(orderData) {
  const response = await fetch(ORDER_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(orderData),
  });

  // Read Django's response
  const data = await response.json();

  // Handle errors returned by Django
  if (!response.ok) {
    const errorMessage = Object.entries(data)
      .map(([field, messages]) => {
        return `${field}: ${
          Array.isArray(messages) ? messages.join(", ") : messages
        }`;
      })
      .join("; ");

    throw new Error(errorMessage || "Failed to place order.");
  }

  // Return the successfully created order
  return data;
}
