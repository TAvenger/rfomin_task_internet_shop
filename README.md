# Internet Shop

Technical task to implement a small online shop. Rails 8 back end with PostgreSQL, Devise for authentication, and a React front end bundled inside the Rails app 

## Features

- Sign up, log in and edit your own profile (Devise).
- Browse and search items, choose quantities, fill a cart and "Checkout" (checkout creates an order and its lines).
- "My Orders": list of your orders, each expandable to show its items.
- Admin role:
  - **Users**: list, add, edit (name, email, role, password) and mark as *Deleted*.
  - **Items**: add, edit and mark as *Deleted*. Admins always see all items, with an extra "Deleted" column.
- Deleted items are hidden from regular users and cannot be ordered, but still appear in existing orders.
- Deleted users cannot sign in. "Cancel my account" marks the user as deleted instead of removing the record (not available to admins).

## Tech stack

- Ruby 3.4, Rails 8.1
- PostgreSQL
- Devise
- React

## Data model

Tables are added only according to tech task
Orders store only quantity per item, so order details show the item's current price.
What would be good to have:
- in order details to remember the checkout price, so if user cancels the order the refund is made according to initial prices
- in items to have their quantity. Right now it assumes that we have unlimited items quantity

## Setup

Requirements: Ruby, Node.js with npm, PostgreSQL.

```bash
bundle install
npm install
bin/rails db:create db:migrate db:seed
bin/dev
```

## Database setup

Tables are created during startup using migrations

### Seed data (LOCAL MACHINE ONLY)

`bin/rails db:seed` creates:

- an admin user `admin@example.com` with password `admin123` (in production the password is read from `ADMIN_PASSWORD`, and the seed fails if it is not set);
- a set of sample fruit items.

Seeds do not run automatically on `rails server`.

## Tests

```bash
bin/rails db:test:prepare
bin/rails test
```

`test/integration/shop_flows_test.rb` covers checkout (amount, lines, rejection of deleted items and invalid quantities) and admin-only access / item visibility.

## Deployment

This project is also deployed to https://railway.com/. Ask author for details
Note: In production `ADMIN_PASSWORD` and `DATABASE_URL` evnvironment variables values are required for proper work