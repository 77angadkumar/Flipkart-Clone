import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.type("html").send(`
    <html>
      <head><title>Bazaarly API Docs</title><style>body{font-family:Inter,system-ui;margin:40px;line-height:1.6}code{background:#f3f4f6;padding:2px 6px;border-radius:6px}li{margin:8px 0}</style></head>
      <body>
        <h1>Bazaarly API</h1>
        <p>All JSON endpoints are prefixed with <code>/api</code>. Protected routes require <code>Authorization: Bearer &lt;token&gt;</code>.</p>
        <h2>Auth</h2>
        <ul><li>POST /api/auth/signup</li><li>POST /api/auth/login</li><li>POST /api/auth/google</li><li>POST /api/auth/forgot-password</li><li>POST /api/auth/reset-password</li><li>GET /api/auth/me</li></ul>
        <h2>Catalog</h2>
        <ul><li>GET /api/products</li><li>GET /api/products/autocomplete?q=phone</li><li>GET /api/products/recommendations?tags=mobile,5g</li><li>GET /api/products/:slug</li><li>GET /api/categories</li></ul>
        <h2>User Commerce</h2>
        <ul><li>GET/POST/PATCH/DELETE /api/cart</li><li>GET/POST/DELETE /api/wishlist</li><li>GET/POST /api/orders</li><li>POST /api/reviews</li><li>POST /api/coupons/validate</li></ul>
        <h2>Payments</h2>
        <ul><li>POST /api/payments/razorpay/order</li><li>POST /api/payments/razorpay/verify</li><li>POST /api/payments/stripe/session</li></ul>
        <h2>Admin</h2>
        <ul><li>GET /api/admin/dashboard</li><li>POST/PATCH/DELETE /api/products</li><li>POST/PATCH/DELETE /api/categories</li><li>GET /api/users</li><li>GET/PATCH /api/orders</li><li>GET/POST /api/coupons</li></ul>
        <h2>Realtime</h2>
        <ul><li>Socket event join:user with user id</li><li>Socket event join:order with order id</li><li>Server event order:update</li></ul>
      </body>
    </html>
  `);
});

export default router;
