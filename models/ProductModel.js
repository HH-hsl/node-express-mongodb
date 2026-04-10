const mongoose = require('mongoose')


let ProductSchema = mongoose.Schema({
    productName: {
        type: String,
        required: true
    },
    description: String,
    price: {
        type: Number,
        required: true
    },
    category: String,
    images: [String],
    stock: {
        type: Number,
        default: 0
    },
    museumId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'museum',
        default: null
    },
    rating: {
        average: { type: Number, default: 0 },
        count: { type: Number, default: 0 }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})


module.exports = mongoose.model('product', ProductSchema)