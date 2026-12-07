const mongoose = require("mongoose");
const {productSchema} = require("./product");

const userSchema = mongoose.Schema({
    name:{
        required: true,
        type: String,
        trim: true,
    },
    email : {
        required: true,
        type: String,
        trim: true,
        validate : {
            validator : (value) => {
                const re = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
                return typeof value === "string" && re.test(value);
            },
            message : 'Please enter a valid email address',
        }
    },
    password : {
        required : true,
        type : String,
        select: false,
        minlength: [6, "Password must have at least 6 characters"],

    },
    address : {
        type : String,
        default : '',
    },
    type : {
        type: String,
        default : 'user',
    },
    cart : [{

        product : productSchema,
        quantity : {
            type: Number,
            required : true,
        }


    }],
    saveForLater : [{

        product : productSchema,
    }],

    keepShoppingFor : [{
        product : productSchema,
    }],
    wishList : [{
        product : productSchema,
    }]

})

const User = mongoose.model("User", userSchema);

module.exports = User;




