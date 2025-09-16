import express from "express";
import cors from "cors";
import {connectDb} from './lib/db.js';
import 'dotenv/config.js'
import serviceRouter from './routes/service.route.js'


import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json()); 
app.use(cors());

// db connection
connectDb();

// api endpoints
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/api/services', serviceRouter)


app.get("/", (req, res) => {
  res.send("API Working");
}); 


app.listen(port, () => {
  console.log(`Server Started on http://localhost:${port}`);
});
