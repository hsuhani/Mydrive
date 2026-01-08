const mongoose= require('mongoose');
function connectToDB(){
    mongoose.connect(process.env.MONGO_URI).then(()=>{
        console.log('connectted to db');
    })

}
module.exports= connectToDB;