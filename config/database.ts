import mongoose from "mongoose";

let isConnected: boolean = false;

const connectDB = async (): Promise<void> => {
    mongoose.set('strictQuery', true);

    if (isConnected) {
        console.log('MongoDB is already connected.');
        return;
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI as string, {
            dbName: 'vmt', // *** CONFIRM THIS IS 'VMT' ***
        });

        isConnected = true;
        console.log('MongoDB connected successfully!');

    } catch (error: any) {
        console.error('MongoDB connection failed:', error.message || error);
        throw new Error('Failed to connect to MongoDB.');
    }
};

export default connectDB;