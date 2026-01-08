const express = require('express');
const app= express();
const dotenv=require('dotenv')
dotenv.config();
const indexRouter = require('./routes/index.routes');

const connectToDB= require('./config/db');
connectToDB();
const cookieParser=require('cookie-parser');
app.use(cookieParser());

app.set('view engine','ejs')
app.use(express.json());
app.use(express.urlencoded({extended:true}));
const userRouter= require('./routes/user.routes')

app.use('/user',userRouter)

app.use('/',indexRouter)
app.listen(3000,()=>{

    console.log('server running');
})
