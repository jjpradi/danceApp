const express=require("express")


const cors=require("cors")
const dotenv=require("dotenv")
const mongodb=require("mongodb")    
const mongoose=require("mongoose")
const multer=require("multer")

dotenv.config()
const app=express()

app.use(express.json())

app.use(cors()) 




const PORT=process.env.PORT || 4000


const initiaizeServer=async()=>{
    try {
        await mongoose.connect(process.env.MONGODB_URI) 

        console.log("Connected to MongoDB")

        app.listen(PORT,()=>{
            console.log(`Server is running on port ${PORT}`)
        })      


    } catch (error) {
        console.error("Error connecting to MongoDB:", error)
    }   
}

initiaizeServer()   




app.post("register",async(req,res)=>{       

    const {name,email,password}=req.body

    try {
        const existingUser=await User.findOne({email})      





        if(existingUser){
            return res.status(400).json({message:"User already exists"})
        }               


        const newUser=new User({name,email,password})                                           



        await newUser.save()        


        res.status(201).json({message:"User registered successfully"})      


    } catch (error) {       

        console.error("Error registering user:", error) 
        res.status(500).json({message:"Internal server error"})
    }       





})  



app.post("/login",async(req,res)=>{

    const {email,password}=req.body             





    try {       

        const user=await User   
        .findOne({email,password})                      


        if(!user){      
            return res.status(400).json({message:"Invalid email or password"})      
        }   

        res.status(200).json({message:"Login successful"})      

    } catch (error) {       


        console.error("Error logging in:", error)       






        res.status(500).json({message:"Internal server error"})
    }           

})  






            









