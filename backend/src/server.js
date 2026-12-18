import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";

const app = express();

// body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// custom logging when req arrives
app.use(morgan("dev")); // log incoming requests
app.use((req, _, next) => {
  console.log(
    `New Req ${req.method} ${req.url} at ${new Date().toISOString()}`,
  );
  next();
});

app.use(helmet()); // secure http headers
app.use(cors({ origin: "http://localhost:3000" })
); // access control allow origin

// rate limiting middleware
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
  })
);

// routes specific middleware (only on matching routes)
app.use("/api", (req, res, next) => {
  console.log("Inside /api route middleware");
  next();
});

// Global timeout middleware
app.use((req, res, next) => {
  const timeout = req.headers['x-timeout'] || 30000; // default timeout of 30 seconds

  res.setTimeout(timeout, () => {
    if (!res.headersSent) {
      res.status(408).json({ error: 'Request Timeout' });
    }
  });
  next();
});


// authentication middleware to populate req.user
app.use((req, res, next) => {
  // Simulate user authentication (replace with actual authentication logic)
  req.user = { id: 1, username: "pradeep" };
  next();
});

// Actual Routes

// sever health check route
app.get("/", (req, res) => {
  // computer hardware and software health check
  const healthCheck = {
    uptime: process.uptime(),
    message: "OK",
  };
  res.json(healthCheck);
});

app.post("/api/data", (req, res) => {
  //route level timeout middleware
  res.setTimeout(10000, () => {
    if (res.headersSent) {
      req.socket.destroy();
    } else {
      res.status(408).end("Request Timeout");
    }
  });

  const data = req.body;
  console.log("Received data:", data);
  res.status(201).json({ message: "Data received successfully", data });
});

app.use((_, res) => {
  res.status(404).json({ error: "Route not found" });
});

// global error handler
app.use((err, _, res, __) => {
  console.error(err.stack);
  res
    .status(err.status || 500)
    .json({ error: {message: err.message, stack: err.status || 500
    } || "Something broke!" });
});

const server = app.listen(8000, () => {
  console.log("Server is listening on Port 8000 and host pradeepHost");
});

server.on("error", (err) => {
  console.error("Server error:", err);
});

server.setTimeout(30000, (socket) => {
  console.log("Server timeout reached for socket:", socket.remoteAddress);
  socket.destroy(); // Close the socket
}); // Set server timeout to 30 seconds

server.requestTimeout = 30000; // Set request timeout to 30 seconds
server.headersTimeout = 30000; // Set headers timeout to 30 seconds
server.keepAliveTimeout = 5000; // Set keep-alive timeout to 5 seconds & If behind a load balancer (ALB, Nginx, etc.), make sure your keepAliveTimeout is slightly higher than the balancer's idle timeout to avoid 502 races. ⁠
