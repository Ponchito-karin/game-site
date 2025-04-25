import { Router } from "express";
import { WelcomeController } from "./controllers/WelcomeController";
import { requireValidSessionMiddleware, sessionMiddleware } from "./middleware/sessionMiddleware";
import { LoginController } from "./controllers/LoginController";
import { RegisterController } from "./controllers/RegisterController";
import { ProductController } from "./controllers/ProductController";
import { ShoppingCartController } from "./controllers/ShoppingCartController";

// Create a router
export const router: Router = Router();

// Setup endpoints
router.get("/", (_, res) => {
    res.send("Welcome to the API!");
});

// Forward endpoints to other routers
const shoppingCartController: ShoppingCartController = new ShoppingCartController();
const welcomeController: WelcomeController = new WelcomeController();
// // Instantiate the new registerController
const registerController: RegisterController = new RegisterController();
const productController: ProductController = new ProductController();
const loginController: LoginController = new LoginController();

// NOTE: After this line, all endpoints will check for a session.
router.use(sessionMiddleware);
// the registration route
router.post("/register", (req, res) => registerController.register(req, res));

router.get("/session", (req, res) => welcomeController.getSession(req, res));
router.delete("/session", (req, res) => welcomeController.deleteSession(req, res));
router.delete("/session/expired", (req, res) => welcomeController.deleteExpiredSessions(req, res));
router.get("/welcome", (req, res) => welcomeController.getWelcome(req, res));
router.get("/products", (req, res) => productController.getProducts(req, res));
router.post("/login", (req, res) => loginController.postLogin(req, res));
router.post("/cart/add", (req, res) => shoppingCartController.addToCart(req, res));
router.get("/cart", (req, res) => shoppingCartController.getCart(req, res));

// NOTE: After this line, all endpoints will require a valid session.
router.use(requireValidSessionMiddleware);

router.get("/secret", (req, res) => welcomeController.getSecret(req, res));

// TODO: The following endpoints have to be implemented in their own respective controller
router.get("/products/:id", (_req, _res) => {
    throw new Error("Return a specific product");
});

export default router;
