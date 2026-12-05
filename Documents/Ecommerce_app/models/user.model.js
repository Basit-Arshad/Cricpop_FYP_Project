const mongoose = require("mongoose");


const userScheme = new mongoose.Schema ({
    name : {
    type:String,
    required : true,
    trim : true,
    minlength: 2,
    maxlength: 50
    },
    email:{
        type: String,
        required : true,
        unique : true,
        lowercase : true,
        trim : true
    },
    password : {
        type : String,
        required : true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^\+?[0-9]{10,15}$/, "Enter a valid phone number"]
},
    role : {
        type : String,
        enum : ["customer" , "admin"],
        default : "customer"
    },
    isActive:{
        type : Boolean,
        default : true
    },
},
    {timestamps : true}
);

const User =  mongoose.model("User" , userScheme);

module.exports = User;
