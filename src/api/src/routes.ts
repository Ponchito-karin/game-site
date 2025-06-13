import { Router } from "express";
import { requireValidSessionMiddleware, sessionMiddleware } from "./middleware/sessionMiddleware";
import { RegisterController } from "./controllers/RegisterController";
import { ProductController } from "./controllers/ProductController";
import { ShoppingCartController } from "./controllers/ShoppingCartController";
import { UserController } from "./controllers/UserController";
import { LoginController } from "./controllers/LoginController";
import { ReviewController } from "./controllers/ReviewController";
import { ZipcodeController } from "./controllers/ZipcodeController";
import { CountryController } from "./controllers/CountryController";
import { PaymentController } from "./controllers/PaymentController";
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
const paymentController: PaymentController = new PaymentController();
// // Instantiate the new registerController
const registerController: RegisterController = new RegisterController();
const productController: ProductController = new ProductController();
const loginController: LoginController = new LoginController();
const reviewController: ReviewController = new ReviewController();
const zipcodeController: ZipcodeController = new ZipcodeController();
const countryController: CountryController = new CountryController();
const emailController: EmailController = new EmailController(new DatabaseService());

router.post("/zipcode", (req, res) => zipcodeController.lookupAddress(req, res));
router.get("/countries", (req, res) => countryController.getCountries(req, res));
// NOTE: After this line, all endpoints will check for a session.
router.use(sessionMiddleware);
router.post("/email/order-confirmation", (req, res) => emailController.getOrderDetails(req, res));
// the registration route
router.post("/register", (req, res) => registerController.register(req, res));
router.post("/products/import", (req, res) => productController.importProducts(req, res));
router.get("/products", (req, res) => productController.getProducts(req, res));
router.post("/login", (req, res) => loginController.postLogin(req, res));
router.post("/cart/add", (req, res) => shoppingCartController.addToCart(req, res));
router.delete("/cart/delete", (req, res) => shoppingCartController.removeItemFromCart(req, res));
router.get("/cart", (req, res) => shoppingCartController.getCart(req, res));
router.get("/session", (req, res) => userController.getSession(req, res));
router.get("/user", (req, res) => userController.getUserById(req, res));
router.post("/products/product-prices", (req, res) => productController.updatePrices(req, res));
router.get("/reviews", (req, res) => reviewController.getReviewOfProduct(req, res));
router.post("/payment", (req, res) => paymentController.handlePayment(req, res));
router.get("/payment/status", (req, res) => paymentController.getPaymentStatus(req, res));

// NOTE: After this line, all endpoints will require a valid session.
router.use(requireValidSessionMiddleware);
router.put("/user", (req, res) => userController.updateUser(req, res));
router.post("/email/order-confirmation-from-orderid", emailController.sendEmailByOrderId.bind(emailController));

// TODO: The following endpoints have to be implemented in their own respective controller

export default router;
