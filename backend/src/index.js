import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. Your API routes — registered BEFORE static
app.get("/api/users", (req, res) => {
  res.json([{ id: 1, name: "Asha" }]);
});

app.get("/hello", (req, res) => {
  res.send("Hello from a route!");
});

app.post("/login", (req, res) => {
  console.log(req.body)
  res.status(201).json({message:"Logged in success."})
})

// 2. Static files — registered AFTER your routes import.meta.dirname work if index.js in root folder
const root = path.join(import.meta.dirname, "..", "public");
app.use(express.static(root))
  
// 3. 404 catch-all (last)
app.use((req, res) => {
  res.status(404).send("Not Found");
});

app.listen(3000);