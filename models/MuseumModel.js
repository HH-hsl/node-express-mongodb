const mongoose = require('mongoose')


let MuseumSchema = mongoose.Schema({
    museumName: {
        type: String,
        required: true
    },
    introduction: String,
    address: String,
    logo: String,
    url: String,
    phone: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
})


module.exports = mongoose.model('museum', MuseumSchema)