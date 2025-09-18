import express from "express";
import cors from "cors";
import {connectDb} from './lib/db.js';
import 'dotenv/config.js'
import serviceRouter from './routes/service.route.js'
import vendorProfileRoute from "./routes/vendorProfile.route.js";
import dashboardRouter from "./routes/dashboard.route.js"
import orderRouter from './routes/order.route.js'


import path from 'path';
import { fileURLToPath } from 'url';
import vendorRouter from "./routes/vendor.route.js";

const app = express();
const port = process.env.PORT || 6000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json()); 
app.use(cors());

// db connection
connectDb();

// api endpoints
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/api/services', serviceRouter)
app.use('/api/vendor',vendorRouter)
app.use('/api/vendor-profile',vendorProfileRoute)
app.use('/api/dashboard', dashboardRouter)
app.use('/api/orders', orderRouter)

app.get("/", (req, res) => {
  res.send("API Working");
}); 


app.listen(port, () => {
  console.log(`Server Started on http://localhost:${port}`);
});
