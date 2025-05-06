import { Router } from "express";
import { requireValidSessionMiddleware, sessionMiddleware } from "./middleware/sessionMiddleware";
import { RegisterController } from "./controllers/RegisterController";
import { ProductController } from "./controllers/ProductController";
import { UserController } from "./controllers/UserController";

// Create a router
export const router: Router = Router();

// Setup endpoints
router.get("/", (_, res) => {
    res.send("Welcome to the API!");
});

// Forward endpoints to other routers
// // Instantiate the new registerController
const registerController: RegisterController = new RegisterController();
const productController: ProductController = new ProductController();
const userController: UserController = new UserController();

// NOTE: After this line, all endpoints will check for a session.
router.use(sessionMiddleware);
// the registration route
router.post("/register", (req, res) => registerController.register(req, res));
router.get("/products", (req, res) => productController.getProducts(req, res));
router.get("/session", (req, res) => userController.getSession(req, res));
router.get("/user", (req, res) => userController.getUserById(req, res));

// NOTE: After this line, all endpoints will require a valid session.
router.use(requireValidSessionMiddleware);
router.put("/user", (req, res) => userController.updateUser(req, res));

// TODO: The following endpoints have to be implemented in their own respective controller
router.get("/products/:id", (_req, _res) => {
    throw new Error("Return a specific product");
});

router.post("/cart/add", (_req, _res) => {
    throw new Error("Add a product to the cart");
});

router.get("/cart", (_req, _res) => {
    throw new Error("Return a list of products in the cart and the total price");
});
