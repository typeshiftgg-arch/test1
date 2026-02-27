import express from "express";
import { createServer as createViteServer } from "vite";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import db from "./src/db.ts";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "aether-secret-key-2026";

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: "Forbidden" });
      req.user = user;
      next();
    });
  };

  // --- User Profile Routes ---
  app.get("/api/user/profile", authenticateToken, (req: any, res) => {
    try {
      const user = db.prepare("SELECT id, email, name, currency, language, income, points, level FROM users WHERE id = ?").get(req.user.id);
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json(user);
    } catch (error) {
      console.error("Profile fetch error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/user/profile", authenticateToken, (req: any, res) => {
    try {
      const { income, currency, language, name } = req.body;
      db.prepare(`
        UPDATE users 
        SET income = COALESCE(?, income), 
            currency = COALESCE(?, currency), 
            language = COALESCE(?, language),
            name = COALESCE(?, name)
        WHERE id = ?
      `).run(income, currency, language, name, req.user.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // --- Budget Routes ---
  app.get("/api/budgets/current", authenticateToken, (req: any, res) => {
    try {
      const month = new Date().toISOString().slice(0, 7); // YYYY-MM
      const budgets = db.prepare("SELECT amount, category FROM budgets WHERE user_id = ? AND month = ?").all(req.user.id, month);
      
      const totalBudget = budgets.find((b: any) => b.category === 'Total')?.amount || 0;
      const categoryBudgets = budgets.filter((b: any) => b.category !== 'Total');
      
      res.json({ amount: totalBudget, categories: categoryBudgets });
    } catch (error) {
      console.error("Budget fetch error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/budgets", authenticateToken, (req: any, res) => {
    try {
      const { amount, category = 'Total' } = req.body;
      const month = new Date().toISOString().slice(0, 7);
      const existing = db.prepare("SELECT id FROM budgets WHERE user_id = ? AND month = ? AND category = ?").get(req.user.id, month, category);
      
      if (existing) {
        db.prepare("UPDATE budgets SET amount = ? WHERE id = ?").run(amount, (existing as any).id);
      } else {
        db.prepare("INSERT INTO budgets (user_id, amount, month, category) VALUES (?, ?, ?, ?)").run(req.user.id, amount, month, category);
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Budget update error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // --- Fixed Expenses Routes ---
  app.get("/api/fixed-expenses", authenticateToken, (req: any, res) => {
    try {
      const fixed = db.prepare("SELECT * FROM fixed_expenses WHERE user_id = ?").all(req.user.id);
      res.json(fixed);
    } catch (error) {
      console.error("Fixed expenses fetch error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/fixed-expenses", authenticateToken, (req: any, res) => {
    try {
      const { amount, category, name, due_day } = req.body;
      const result = db.prepare(`
        INSERT INTO fixed_expenses (user_id, amount, category, name, due_day)
        VALUES (?, ?, ?, ?, ?)
      `).run(req.user.id, amount, category, name, due_day);
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      console.error("Fixed expense creation error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/fixed-expenses/:id", authenticateToken, (req: any, res) => {
    try {
      db.prepare("DELETE FROM fixed_expenses WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Fixed expense deletion error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      const result = db.prepare("INSERT INTO users (email, password, name) VALUES (?, ?, ?)").run(email, hashedPassword, name);
      const token = jwt.sign({ id: result.lastInsertRowid, email }, JWT_SECRET);
      res.json({ token, user: { id: result.lastInsertRowid, email, name } });
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (user && await bcrypt.compare(password, user.password)) {
      const token = jwt.sign({ id: user.id, email }, JWT_SECRET);
      res.json({ token, user: { id: user.id, email, name: user.name, currency: user.currency, language: user.language } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // --- Expense Routes ---
  app.get("/api/expenses", authenticateToken, (req: any, res) => {
    try {
      const expenses = db.prepare("SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC").all(req.user.id);
      res.json(expenses);
    } catch (error) {
      console.error("Expenses fetch error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/expenses", authenticateToken, (req: any, res) => {
    try {
      const { amount, category, merchant, date, notes, payment_method } = req.body;
      if (!amount || !category || !date) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      const result = db.prepare(`
        INSERT INTO expenses (user_id, amount, category, merchant, date, notes, payment_method)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(req.user.id, amount, category, merchant, date, notes, payment_method);
      
      // Award points
      db.prepare("UPDATE users SET points = points + 10 WHERE id = ?").run(req.user.id);
      
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      console.error("Expense creation error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/expenses/:id", authenticateToken, (req: any, res) => {
    try {
      const { amount, category, merchant, date, notes, payment_method } = req.body;
      db.prepare(`
        UPDATE expenses 
        SET amount = COALESCE(?, amount), 
            category = COALESCE(?, category), 
            merchant = COALESCE(?, merchant),
            date = COALESCE(?, date),
            notes = COALESCE(?, notes),
            payment_method = COALESCE(?, payment_method)
        WHERE id = ? AND user_id = ?
      `).run(amount, category, merchant, date, notes, payment_method, req.params.id, req.user.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Expense update error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/expenses/:id", authenticateToken, (req: any, res) => {
    try {
      db.prepare("DELETE FROM expenses WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Expense deletion error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
