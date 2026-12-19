import express from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { fetchTasks, addTask, removeTask, } from "../controllers/tasks.controller.js";

import { setCompleted } from "../services/tasks.store.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", fetchTasks);
router.post("/", addTask);
router.put("/:taskId", async (req, res) => {
  const { completed } = req.body;
  if (typeof completed !== "boolean") return res.sendStatus(400);
  await setCompleted(req.user.sub, req.params.taskId, completed);
  res.json({ completed });
});
router.delete("/:taskId", removeTask);

export default router;
