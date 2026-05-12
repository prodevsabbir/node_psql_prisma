import "dotenv/config";
import express from "express";
import pkg from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import morgan from "morgan";
import { userInfo } from "os";

const { PrismaClient } = pkg;

const PORT = process.env.PORT || 8000;

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const app = express();
app.use(morgan("dev"));

app.use(express.json());

//post data
app.post("/register-user", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password,
      },
    });
    res.status(201).json(user);
  } catch (error) {
    // console.log(error);
    res.status(500).json({ error: error.message });
  }
});

//get user
app.get("/get-user", async (req, res) => {
  try {
    const email = req.body.email;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const user = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    // console.log(error);
    res.status(500).json({ error: error.message });
  }
});

//get all user
app.get("/get-all-users", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    if (!users) return res.status(404).json({ error: "Users not found" });

    res.status(200).json(users);
  } catch (error) {
    // console.log(error);
    res.status(500).json({ error: error.message });
  }
});

//update user
app.put("/update-user", async (req, res) => {
  try {
    const { email, name, password } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const user = await prisma.user.update({
      where: {
        email: email,
      },
      data: {
        name,
        password,
      },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    // console.log(error);
    res.status(500).json({ error: error.message });
  }
});

//delete user
app.delete("/delete-user/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    console.log(id);
    if (!id) return res.status(400).json({ error: "ID is required" });

    const user = await prisma.user.delete({
      where: {
        id: id,
      },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.status(200).json("User deleted successfully");
  } catch (error) {
    // console.log(error);
    res.status(500).json({ error: error.message });
  }
});


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
