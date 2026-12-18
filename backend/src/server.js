import express from "express";

const app = express();

app.get("", (req, res) => {
  res.send("Server is Sending this message!");
});

app.listen(8000, () => {
  console.log("Server is listening on Port 8000 and host pradeepHost");
});
