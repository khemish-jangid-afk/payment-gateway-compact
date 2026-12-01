# Payment Gateway

## Setup
    npm install
    npm run dev

## Structure
    src/
      components/   layout (Sidebar, MainLayout), ui (shared small components), dashboard, developer
      pages/        ek file = ek page (route)
      services/     API / mock data (paymentService, accountService)
      hooks/        useAsync, useCopy, useFilters
      utils/        constants, format, validators, filters, csv
      styles/       base.css (layout + shared), pages.css (page specific)

Connect the real API calls through the functions in `services/`.

## Backend
    cd ../backend
    npm install
    copy .env.example .env
    npm run dev

The backend proxies the documented DivinePay login and dashboard endpoints.
