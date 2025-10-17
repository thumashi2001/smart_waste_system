// src/server.js
import { connectMongo } from "./db/mongo.js";
import { createApp } from "./app.js";
import { config } from "./config/index.js";

// repositories
import { UserRepository } from "./repositories/UserRepository.js";
import { SubscriptionRepository } from "./repositories/SubscriptionRepository.js";

// adapters
import { BcryptHasher } from "./adapters/BcryptHasher.js";
import { JwtTokenManager } from "./adapters/JwtTokenManager.js";
import { MockPaymentGateway } from "./adapters/MockPaymentGateway.js";

// services
import { AuthService } from "./services/AuthService.js";
import { UserService } from "./services/UserService.js";
import { SubscriptionService } from "./services/SubscriptionService.js";
import { PaymentService } from "./services/PaymentService.js";

// controllers
import { AuthController } from "./controllers/AuthController.js";
import { UserController } from "./controllers/UserController.js";
import { SubscriptionController } from "./controllers/SubscriptionController.js";
import { PaymentController } from "./controllers/PaymentController.js";

// routes
import { authRoutes } from "./routes/auth.routes.js";
import { userRoutes } from "./routes/users.routes.js";
import { subscriptionRoutes } from "./routes/subscriptions.routes.js";
import { paymentRoutes } from "./routes/payments.routes.js";

// middleware
import { requireAuth } from "./middlewares/auth.js";

async function main() {
  await connectMongo();

  // deps
  const users = new UserRepository();
  const subs = new SubscriptionRepository();
  const hasher = new BcryptHasher();
  const tokens = new JwtTokenManager();
  const gateway = new MockPaymentGateway();

  // services
  const authService = new AuthService({ users, hasher, tokens });
  const userService = new UserService({ users });
  const subscriptionService = new SubscriptionService({ subs });
  const paymentService = new PaymentService({ gateway });

  // controllers (note: AuthController/UserController are factories, PaymentController is a class)
  const authCtrl = AuthController({ authService, tokens });
  const userCtrl = UserController({ userService });
  const subCtrl  = SubscriptionController({ subscriptionService });

  // ✅ instantiate the class with `new` (match your class constructor signature)
  // If your class is `constructor({ service })`, use this:
  const payCtrl = new PaymentController({ service: paymentService });

  // If your class is `constructor({ paymentService })`, instead use:
  // const payCtrl = new PaymentController({ paymentService });

  const authed = requireAuth(tokens);

  const routes = {
    auth:            authRoutes(authCtrl, authed),                 // /api/auth/*
    users:           userRoutes(userCtrl, authed),
    subscriptions:   subscriptionRoutes(subCtrl, authed),
    payments:        paymentRoutes(payCtrl, authed),
  };

  const app = createApp({ routes });
  app.listen(config.port, () => {
    console.log(`✅ API running on http://localhost:${config.port}`);
  });
}

main().catch((e) => {
  console.error("❌ Server crashed:", e);
  process.exit(1);
});
