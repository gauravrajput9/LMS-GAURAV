import express from "express"
import { isAuthenticated } from "../middlewares/isAuthenticated.middleware.js"
import {
  createCheckoutSession,
  getCourseWithPurchaseStatus,
  stripeWebhook,
  verifyCheckoutSession,
} from "../controllers/coursePurchase.controller.js"

const purchaseRouter = express.Router()

purchaseRouter.route("/checkout/create-checkout-session").post(isAuthenticated,createCheckoutSession)
purchaseRouter.route("/verify-session").post(isAuthenticated, verifyCheckoutSession)

purchaseRouter.post("/webhook", stripeWebhook);
purchaseRouter.route("/:id/detail-with-status").get(getCourseWithPurchaseStatus)
purchaseRouter.route("/get-purchased-course/:id").post(isAuthenticated, getCourseWithPurchaseStatus)

export default purchaseRouter   