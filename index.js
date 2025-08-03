import express from 'express';
import connectDB from './config/db.js';
import cors from 'cors';
import authRoutes from './routes/blog.js'
import uploadRouter from "./upload.js";
import categoryRoutes from "./routes/category.js"; 
import dynamoClient from "./config/aws.js"; // your DynamoDB client
import { ListTablesCommand } from "@aws-sdk/client-dynamodb";

const app = express();
const PORT =  9000;
connectDB();


app.use("/api", uploadRouter)
app.get('/', (req, res) => {
  res.send('Api server is running!');
})

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static('public/uploads'))
app.use("/api/v1/", authRoutes);
app.use("/api/v1/categories", categoryRoutes)


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
})


async function testDynamoConnection() {
  try {
    const data = await dynamoClient.send(new ListTablesCommand({}));
    console.log("DynamoDB tables:", data.TableNames);
    console.log("DynamoDB connection successful ✅");
  } catch (error) {
    console.error("DynamoDB connection failed ❌", error);
  }
}

testDynamoConnection();
