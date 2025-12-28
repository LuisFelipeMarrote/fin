import express from "express";
import mainRouter from "./infra/routers/router.js" 
import "dotenv/config"; 

const app = express();

app.use('/api', mainRouter);

const PORT = process.env.PORT || 7001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});