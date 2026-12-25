import jwt from "jsonwebtoken";
import Stripe from "stripe";
import { Course } from "../models/courses.models.js";
import { CoursePurchase } from "../models/purchaseCourse.model.js";
import { User } from "../models/user.models.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const finalizeCoursePurchase = async (purchase, amountTotal = null) => {
  const courseId = purchase.courseId?._id || purchase.courseId;
  const userId = purchase.userId?._id || purchase.userId;

  if (purchase.status !== "completed") {
    if (typeof amountTotal === "number") {
      purchase.amount = amountTotal / 100;
    }
    purchase.status = "completed";
    await purchase.save();
  }

  await Promise.all([
    User.findByIdAndUpdate(userId, {
      $addToSet: { enrolledCourses: courseId },
    }),
    Course.findByIdAndUpdate(courseId, {
      $addToSet: { enrolledStudents: userId },
    }),
  ]);

  return purchase;
};

const normalizeClientUrl = (baseUrl) => {
  if (!baseUrl) return null;
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
};

const buildClientUrl = (pathname) => {
  const normalized =
    normalizeClientUrl(process.env.CLIENT_URL) ||
    normalizeClientUrl(process.env.FRONTEND_URL);

  if (!normalized) {
    throw new Error(
      "CLIENT_URL (or FRONTEND_URL) env variable is not configured for checkout redirects."
    );
  }

  return new URL(pathname, normalized).toString();
};

// Create Checkout Session
export const createCheckoutSession = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Course id is required" });
    }

    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found!");

    const newPurchase = new CoursePurchase({
      courseId: id,
      userId,
      amount: course.coursePrice,
      status: "pending",
    });

    const successUrl = buildClientUrl(
      `/courseProgress/${course._id}?session_id={CHECKOUT_SESSION_ID}`
    );
    const cancelUrl = buildClientUrl(`/course-details/${course._id}`);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: course.courseTitle,
              description: course.subtitle || course.description || course.courseTitle,
            },
            unit_amount: course.coursePrice * 100,
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId: userId.toString(),
        id: course._id.toString(),
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    if (!session.url) return res.status(400).send("Error while creating session");

    newPurchase.paymentId = session.id;
    await newPurchase.save();

    return res.status(200).json({
      url: session.url,
      message: "Session created successfully",
    });
  } catch (error) {
   console.log("Payment session error:", {
    message: error.message,
    stack: error.stack,
    cause: error.cause,
  });
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


export const stripeWebhook = async (req, res) => {


  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  let event;

  try {
    const sig = req.headers["stripe-signature"];
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error("❌ Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }


  if (event.type === "checkout.session.completed") {
    const session = event.data.object;


    try {
      const purchase = await CoursePurchase.findOne({ paymentId: session.id }).populate({
        path: "courseId",
        populate: {
          path: "lectures",
          model: "Lecture",
        },
      });

      if (!purchase) {
        console.warn("⚠️ Purchase not found for session ID:", session.id);
        return res.status(404).json({ message: "Purchase not found" });
      }

      await finalizeCoursePurchase(purchase, session.amount_total);

      return res.status(200).json({
        purchase,
      });
    } catch (error) {
      console.error("❌ Error processing webhook event:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  // Respond for other events
  return res.status(200).send();
};


export const reconcilePendingPurchasesForUser = async (userId) => {
  try {
    const pendingPurchases = await CoursePurchase.find({
      userId,
      status: "pending",
    });

    if (pendingPurchases.length === 0) return;

    await Promise.all(
      pendingPurchases.map(async (purchase) => {
        try {
          if (!purchase.paymentId) return;
          const session = await stripe.checkout.sessions.retrieve(
            purchase.paymentId
          );
          if (
            session &&
            (session.payment_status === "paid" ||
              session.status === "complete")
          ) {
            await finalizeCoursePurchase(purchase, session.amount_total);
          }
        } catch {
          // Skip invalid or unreachable sessions without blocking /getUser
        }
      })
    );
  } catch (error) {
    console.error("Reconcile pending purchases error:", error.message);
  }
};

export const verifyCheckoutSession = async (req, res) => {
  try {
    const userId = req.user._id;
    const { sessionId } = req.body;

    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({ message: "Session ID is required" });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session) {
      return res.status(404).json({ message: "Checkout session not found" });
    }

    if (session.payment_status !== "paid" && session.status !== "complete") {
      return res.status(400).json({
        verified: false,
        message: "Payment has not been completed yet",
      });
    }

    const purchase = await CoursePurchase.findOne({
      paymentId: session.id,
      userId,
    });

    if (!purchase) {
      return res.status(404).json({
        verified: false,
        message: "Matching purchase record not found",
      });
    }

    await finalizeCoursePurchase(purchase, session.amount_total);

    return res.status(200).json({
      verified: true,
      courseId: purchase.courseId,
      message: "Enrollment confirmed successfully",
    });
  } catch (error) {
    console.error("Verify checkout session error:", error.message);
    return res.status(500).json({
      verified: false,
      message: "Failed to verify enrollment",
    });
  }
};

export const getCourseWithPurchaseStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id)
      .populate({ path: "creator", select: "name photoUrl" })
      .populate({ path: "lectures" });

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    let userId = req.user?._id || null;
    if (!userId && req.cookies?.token) {
      try {
        const decoded = jwt.verify(
          req.cookies.token,
          process.env.DIGITAL_SIGNATURE_KEY
        );
        const user = decoded.user_id
          ? await User.findById(decoded.user_id).select("_id enrolledCourses")
          : await User.findOne({ email: decoded.email }).select("_id enrolledCourses");
        userId = user?._id || null;
      } catch {
        userId = null;
      }
    }

    let purchased = false;
    if (userId) {
      const [purchase, userDoc] = await Promise.all([
        CoursePurchase.findOne({
          courseId: id,
          userId,
          status: "completed",
        }),
        User.findById(userId).select("enrolledCourses"),
      ]);
      const inEnrolled = userDoc?.enrolledCourses?.some(
        (courseId) => courseId.toString() === id.toString()
      );
      purchased = Boolean(purchase || inEnrolled);
    }

    return res.status(200).json({
      course,
      purchased,
      message: "Course details fetched successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
