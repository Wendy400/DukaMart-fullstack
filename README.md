# DukaMart – E-Commerce and Inventory Management System

## 1. Project Overview

DukaMart is a full-stack e-commerce and inventory management application developed to help small and medium-sized businesses manage their products, monitor stock levels, and sell products through an online storefront.

The application provides two main interfaces: a customer-facing storefront and an administrative dashboard.

The storefront allows customers to create accounts, browse available products, search and filter the product catalog, manage their shopping carts, place orders, and make payments using M-Pesa. Customers can also view their account information, track their order history, and contact customer support.

The administrative dashboard provides staff members with tools to manage products, monitor inventory, view customer orders, and update order fulfilment statuses.

DukaMart is built using React for the frontend and Python Django with Django REST Framework for the backend. SQLite is used for local development, with PostgreSQL supported as a deployment database.

The project aims to simplify business operations by bringing online sales, inventory management, customer accounts, and order processing together in one platform.

---

## 2. Problem Statement

Many small and medium-sized businesses still rely on manual processes or disconnected systems to manage their inventory and sales.

These approaches can make it difficult to:
- Keep track of available stock and product quantities.
- Maintain accurate product and pricing information.
- Manage customer orders efficiently.
- Provide customers with convenient online shopping options.
- Monitor order progress and payment status.
- Maintain a consistent record of business transactions.

DukaMart addresses these challenges by providing a centralized platform where business owners can manage inventory and orders while customers can conveniently shop online.

---

## 3. Project Objectives

The main objectives of DukaMart are to:

1. Develop an online storefront where customers can browse and purchase products.
2. Provide an administrative dashboard for product and inventory management.
3. Implement customer registration, authentication, and account management.
4. Enable customers to place orders and view their individual order histories.
5. Integrate M-Pesa Daraja API to support mobile payment requests and payment verification.
6. Provide order management functionality for administrators.
7. Develop a responsive and user-friendly interface for both customers and administrators.

---

## 4. Key Features

### 4.1 Customer Storefront

The customer-facing section provides an online shopping experience with the following features:

- **Customer registration and login:** Customers can create accounts and securely access the application.
- **Product browsing:** View available products, descriptions, images, categories, and prices.
- **Product search and filtering:** Find products using the available search and category filters.
- **Shopping cart:** Add products, remove items, and adjust quantities.
- **Checkout:** Submit customer details and delivery information when placing an order.
- **M-Pesa integration:** Initiate mobile payment requests through Safaricom's Daraja API.
- **Order confirmation:** Display order information after successful order creation.
- **Customer account:** View personal account information.
- **Order history:** View orders associated with the logged-in customer.
- **Customer support:** Access DukaMart customer care contact information.

### 4.2 Administrative Dashboard

The administrative interface provides tools for managing the business operations.

- **Dashboard:** Access the main administrative interface.
- **Product management:** Add, view, update, and delete products.
- **Inventory management:** Monitor available stock quantities.
- **Stock indicators:** Identify products that are in stock, running low, or out of stock.
- **Order management:** View customer orders and their details.
- **Order fulfilment:** Update order statuses as orders are processed and delivered.
- **Access control:** Restrict administrative functionality to authorized staff accounts.

### 4.3 Authentication and Authorization

DukaMart implements role-based access for customers and administrators.

- Customers can register through the application.
- Administrator accounts are created and managed through Django Admin.
- Authenticated customers access the storefront and their own order information.
- Administrators access the administrative dashboard and management functions.
- Backend API permissions enforce access restrictions in addition to frontend route protection.

### 4.4 M-Pesa Payment Integration

The application integrates Safaricom's Daraja API to support M-Pesa STK Push payments.

The payment process includes:

1. A customer places an order.
2. The application initiates an STK Push request.
3. The customer receives a payment prompt on their mobile phone.
4. Safaricom sends the transaction result to the application's callback endpoint.
5. The backend verifies the transaction with Safaricom.
6. The order payment status is updated based on the verified result.

The current implementation uses the Daraja sandbox environment for development and testing. Live payment processing requires approved production credentials and configuration.

---

## 5. Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| JavaScript | Frontend application logic |
| Tailwind CSS | Responsive interface styling |
| React Router | Frontend navigation and routing |
| Context API | Shared application state management |
| Python | Backend programming language |
| Django | Backend web framework |
| Django REST Framework | REST API development |
| SQLite | Local development database |
| PostgreSQL | Supported deployment database |
| M-Pesa Daraja API | Mobile payment integration |
| JWT | API authentication |
| Git and GitHub | Version control and collaboration |

---

## 6. System Architecture

DukaMart follows a frontend-backend architecture in which the React application communicates with the Django REST API over HTTP.

### Frontend – React

The frontend is responsible for:
- Rendering the customer storefront and administrative dashboard.
- Managing navigation and protected routes.
- Displaying products and order information.
- Managing shopping cart interactions.
- Sending requests to the backend API.
- Presenting authentication and checkout interfaces.

### Backend – Django and Django REST Framework

The backend handles:
- User authentication and authorization.
- Product and inventory management.
- Order creation and processing.
- Server-side price calculations.
- Stock availability validation.
- Customer-specific order retrieval.
- M-Pesa payment initiation and verification.

### Database

The database stores application information, including:
- User accounts.
- Product records.
- Inventory quantities.
- Customer orders.
- Order items.
- Payment references and transaction statuses.

### Payment Gateway

Safaricom Daraja API facilitates communication between DukaMart and the M-Pesa payment service.

The backend initiates payment requests and receives transaction callbacks for verification and payment status updates.

---

## 7. Project Structure

The project is organized into separate frontend and backend applications.

```text
Duka-Mart/
│
├── backend/
│   ├── accounts/
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── permissions.py
│   │
│   ├── products/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   └── views.py
│   │
│   ├── orders/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   └── views.py
│   │
│   ├── services/
│   │   └── mpesa.py
│   │
│   ├── config/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── src/
│   ├── auth/
│   ├── admin/
│   ├── context/
│   ├── storefront/
│   ├── services/
│   ├── components/
│   ├── App.jsx
│   └── main.jsx
│
├── public/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

*Note: This is a simplified representation of the main application structure.*

---

## 8. Requirements

Before running DukaMart locally, ensure you have installed:

- Node.js and npm.
- Python 3.11 or newer.
- Git.
- SQLite for local development.
- A code editor such as Visual Studio Code.

For M-Pesa testing, you will also need Safaricom Daraja sandbox credentials.

---

## 9. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd Duka-Mart
```

### Step 2: Set Up the Frontend

Install the required frontend dependencies:

```bash
npm install
```

Create the local environment file:

```bash
cp -n .env.example .env
```

Configure the frontend variables in `.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_SUPPORT_EMAIL=your-support-email@example.com
```

### Step 3: Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment.

For Linux or WSL:

```bash
source .venv/bin/activate
```

For Windows:

```bash
.venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Create the backend environment file:

```bash
cp -n .env.example .env
```

Configure the required Django, database, and Daraja settings using the example configuration.

### Step 4: Apply Database Migrations

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

### Step 5: Start the Django Backend

```bash
python manage.py runserver
```

The backend will be available at:

`http://127.0.0.1:8000/`

### Step 6: Start the React Frontend

Open another terminal at the project root and run:

```bash
npm run dev
```

The frontend will normally be available at:

`http://localhost:5173/`

---

## 10. Environment Configuration

DukaMart uses environment variables to separate application configuration from source code.

### Frontend Configuration

The root `.env.example` documents:

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Django backend API origin |
| `VITE_SUPPORT_EMAIL` | Optional customer support email |

### Backend Configuration

The `backend/.env.example` documents:

| Variable | Description |
|---|---|
| `DJANGO_SECRET_KEY` | Django application secret |
| `DJANGO_DEBUG` | Development/debugging setting |
| `DJANGO_ALLOWED_HOSTS` | Permitted backend hosts |
| `DJANGO_CORS_ALLOWED_ORIGINS` | Allowed frontend origins |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Trusted CSRF origins |
| `STOREFRONT_URL` | Customer storefront URL |
| `DJANGO_DB_ENGINE` | Database engine |
| `DJANGO_DB_*` | Database connection settings |
| `DARAJA_*` | M-Pesa API credentials and callback configuration |

Actual `.env` files must remain private and must never be committed to GitHub.

---

## 11. Application Routes

### Customer Routes

| Route | Description | Access |
|---|---|---|
| `/login` | Customer and administrator login | Public |
| `/register` | Customer registration | Public |
| `/store` | Storefront homepage | Public |
| `/store/shop` | Product catalog | Public |
| `/store/cart` | Shopping cart | Customer |
| `/store/checkout` | Checkout and order placement | Customer |
| `/store/orders` | Customer order history | Customer |
| `/store/account` | Customer account information | Customer |

### Administrative Routes

| Route | Description | Access |
|---|---|---|
| `/` | Administrative dashboard | Staff |
| `/products` | Product management | Staff |
| `/products/new` | Add a product | Staff |
| `/products/:id/edit` | Edit a product | Staff |
| `/orders` | Manage customer orders | Staff |

---

## 12. Security and Data Protection

DukaMart implements several measures to protect application data and restrict unauthorized access.

- Passwords are handled through Django's authentication system.
- JWT authentication is used for protected API requests.
- Customer and administrator permissions are enforced at the backend.
- Customers can only retrieve orders associated with their authenticated accounts.
- Product modifications and order fulfilment management are restricted to staff.
- Order totals are calculated on the backend rather than trusted from frontend input.
- Product availability and stock quantities are validated during order creation.
- M-Pesa payment results are checked against Safaricom before being treated as confirmed payments.
- Environment variables are used to keep sensitive configuration outside source code.

For production deployment, HTTPS, secure secret management, production database credentials, appropriate cookie/token security, and restricted host and origin settings must be configured.

---

## 13. Testing and Validation

### Frontend

Run the following commands from the project root:

```bash
npm run build
npm test
```

The build command checks whether the frontend can be compiled for production. The test command runs the configured frontend test suite.

### Backend

Run the following commands from the `backend/` directory with the virtual environment activated:

```bash
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

These commands check Django configuration, detect model changes that require migrations, and execute the backend test suite.

### Manual Testing

Important application workflows to verify include:

- Customer registration and login.
- Administrator login and dashboard access.
- Product browsing and search.
- Adding and updating shopping cart items.
- Customer checkout and order creation.
- Customer-specific order history.
- Administrative product and order management.
- API permission enforcement.
- M-Pesa sandbox payment initiation and callback verification.

---

## 14. Future Improvements

Potential areas for further development include:

- Automated stock reservation expiry and recovery.
- Improved payment retry and failure handling.
- Secure production token storage and session management.
- Automated email and SMS order notifications.
- Advanced sales and inventory reports.
- Product reviews and customer ratings.
- Delivery tracking.
- Production deployment and monitoring.
- Expanded automated frontend and backend test coverage.

---

## 15. Project Purpose and Expected Impact

DukaMart demonstrates how modern web technologies can be combined to develop a centralized e-commerce and inventory management platform.

By integrating product management, stock monitoring, online shopping, order processing, customer accounts, and mobile payment functionality, the application aims to improve the efficiency of small and medium-sized businesses.

The project contributes to **Sustainable Development Goal 8: Decent Work and Economic Growth**, by supporting business digitization, operational efficiency, and opportunities for small business growth.

It also demonstrates practical application of full-stack software development concepts, including frontend development, backend API design, database management, authentication, authorization, and third-party payment integration.

---

## 16. License

This project was developed as part of an educational full-stack software development and incubation programme at eMobilis.

