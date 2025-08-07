import mongoose from "mongoose";


mongoose.connect("mongodb+srv://ley:39008AMf@cluster0.0fxfmas.mongodb.net/muebles1?retryWrites=true&w=majority&appName=Cluster0")


    .then(() => console.log("Conectados a la BD"))
    .catch( (error) => console.log("Tenemos un error ", error ))