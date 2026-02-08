import dotenv from "dotenv";

dotenv.config();

const myObj = {
  processEnv: {
    PORT: process.env.PORT,
    MONGO_URI: process.env.MONGO_URI,
    NODE_ENV: process.env.NODE_ENV,
  },
};

export default myObj;
