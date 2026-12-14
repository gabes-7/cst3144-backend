const express = require("express")
const cors = require("cors")
const app = express();
app.use(cors({
    origin: ["http://127.0.0.1:5500", "https://gabes-7.github.io"]
}))
app.use(express.json())
const port = process.env.PORT || 3000;
app.get("/lessons", async function(request, response){
    try{
        const database = client.db("afterSchoolStudio");
        const lessons = await database.collection("lesson").find({}).toArray();
        response.json(lessons);
    } catch (error) {
        response.status(500).json({ error: "Could noot load lessons"});
    }
});
app.post("/orders", async function (request, response) {
    try {
        const database = client.db("afterSchoolStudio")
        const { name, phone, lessons } = request.body
        const result = await database.collection("order").insertOne({ name, phone, lessons })
        response.status(201).json({ orderId: result.insertedId})
    } catch (error) {
        response.status(500).json({ error: "Could not save order"})
    }
})
require("dotenv").config({ path: "./config.env"});
const { MongoClient } = require("mongodb");
const client = new MongoClient(process.env.MONGODB_URI)
async function startServer() {
    try {
        await client.connect();
        console.log("Connected to MongoDB Atlas");
        app.listen(port, function() {
            console.log("Server listening on port" + port);
        });
    } catch (error){
        console.error("Could not connect to Atlas", error.message);
    }
}
startServer();