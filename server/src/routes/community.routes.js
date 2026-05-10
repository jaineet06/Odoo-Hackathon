import { Router } from "express";
import { body, param, query } from "express-validator";
import { authenticate, optionalAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import * as postController from "../controllers/community/post.controller.js";
import * as commentController from "../controllers/community/comment.controller.js";
import * as followController from "../controllers/community/follow.controller.js";
import * as tagController from "../controllers/community/tag.controller.js";

const router = Router();

router.get(
  "/posts",
  optionalAuth,
  [
    query("category").optional().isIn(["TIP", "QUESTION", "ITINERARY", "GUIDE", "EXPERIENCE", "ALL", ""]),
    query("sort").optional().isIn(["latest", "popular", "trending", ""]),
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 50 }),
  ],
  validate,
  postController.listPosts,
);

router.get("/trending", optionalAuth, postController.getTrending);

router.get("/tags", tagController.listTags);

router.get("/posts/:id", optionalAuth, [param("id").isInt()], validate, postController.getPost);

router.post(
  "/posts",
  authenticate,
  [
    body("title").trim().notEmpty().isLength({ max: 200 }),
    body("content").trim().notEmpty().isLength({ min: 20 }),
    body("category").isIn(["TIP", "QUESTION", "ITINERARY", "GUIDE", "EXPERIENCE"]),
    body("coverImage").optional({ nullable: true }).isString(),
    body("tripId").optional({ nullable: true }).isInt(),
    body("tags").optional().isArray(),
  ],
  validate,
  postController.createPost,
);

router.put(
  "/posts/:id",
  authenticate,
  [
    param("id").isInt(),
    body("title").optional().trim().notEmpty(),
    body("content").optional().trim().notEmpty(),
    body("category").optional().isIn(["TIP", "QUESTION", "ITINERARY", "GUIDE", "EXPERIENCE"]),
    body("coverImage").optional({ nullable: true }).isString(),
    body("tripId").optional({ nullable: true }).isInt(),
    body("tags").optional().isArray(),
  ],
  validate,
  postController.updatePost,
);

router.delete("/posts/:id", authenticate, [param("id").isInt()], validate, postController.removePost);

router.post("/posts/:id/like", authenticate, [param("id").isInt()], validate, postController.toggleLike);

router.get(
  "/posts/:postId/comments",
  optionalAuth,
  [param("postId").isInt()],
  validate,
  commentController.listComments,
);

router.post(
  "/posts/:postId/comments",
  authenticate,
  [
    param("postId").isInt(),
    body("content").trim().notEmpty(),
    body("parentId").optional({ nullable: true }).isInt(),
  ],
  validate,
  commentController.createComment,
);

router.put(
  "/comments/:id",
  authenticate,
  [param("id").isInt(), body("content").trim().notEmpty()],
  validate,
  commentController.updateComment,
);

router.delete("/comments/:id", authenticate, [param("id").isInt()], validate, commentController.removeComment);

router.post("/comments/:id/like", authenticate, [param("id").isInt()], validate, commentController.toggleLike);

router.post("/follow/:userId", authenticate, [param("userId").isInt()], validate, followController.toggleFollow);

router.get(
  "/users/:userId/followers",
  optionalAuth,
  [param("userId").isInt(), query("page").optional().isInt({ min: 1 }), query("limit").optional().isInt({ min: 1, max: 50 })],
  validate,
  followController.listFollowers,
);

router.get(
  "/users/:userId/following",
  optionalAuth,
  [param("userId").isInt(), query("page").optional().isInt({ min: 1 }), query("limit").optional().isInt({ min: 1, max: 50 })],
  validate,
  followController.listFollowing,
);

router.get(
  "/users/:userId/profile",
  optionalAuth,
  [param("userId").isInt()],
  validate,
  followController.getProfile,
);

export default router;
