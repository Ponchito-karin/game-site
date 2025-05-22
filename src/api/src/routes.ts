import { Router } from "express";
import { requireValidSessionMiddleware, sessionMiddleware } from "./middleware/sessionMiddleware";
import { RegisterController } from "./controllers/RegisterController";
import { ProductController } from "./controllers/ProductController";
import { ShoppingCartController } from "./controllers/ShoppingCartController";
import { UserController } from "./controllers/UserController";
import { LoginController } from "./controllers/LoginController";
import { EmailController } from "./controllers/EmailController";
import { DatabaseService } from "./services/DatabaseService";

// Create a router
export const router: Router = Router();

// Setup endpoints
router.get("/", (_, res) => {
    res.send("Welcome to the API!");
});

// Forward endpoints to other routers
const shoppingCartController: ShoppingCartController = new ShoppingCartController();
const userController: UserController = new UserController();
// // Instantiate the new registerController
const registerController: RegisterController = new RegisterController();
const productController: ProductController = new ProductController();
const loginController: LoginController = new LoginController();
const emailController: EmailController = new EmailController(new DatabaseService());

// NOTE: After this line, all endpoints will check for a session.
router.use(sessionMiddleware);
router.post("/email/order-confirmation", (req, res) => emailController.getOrderDetails(req, res));
// the registration route
router.post("/register", (req, res) => registerController.register(req, res));
router.get("/products", (req, res) => productController.getProducts(req, res));
router.post("/login", (req, res) => loginController.postLogin(req, res));
router.post("/cart/add", (req, res) => shoppingCartController.addToCart(req, res));
router.delete("/cart/delete", (req, res) => shoppingCartController.removeItemFromCart(req, res));
router.get("/cart", (req, res) => shoppingCartController.getCart(req, res));
router.get("/session", (req, res) => userController.getSession(req, res));
router.get("/user", (req, res) => userController.getUserById(req, res));

// NOTE: After this line, all endpoints will require a valid session.
router.use(requireValidSessionMiddleware);
router.put("/user", (req, res) => userController.updateUser(req, res));

// TODO: The following endpoints have to be implemented in their own respective controller
router.get("/products/:id", (_req, _res) => {
    throw new Error("Return a specific product");
});

export default router;
