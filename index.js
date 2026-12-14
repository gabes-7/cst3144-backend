const express = require("express")
const app = express();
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