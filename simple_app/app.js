require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const authRoutes = require('./route/auth');
const MongoStore = require('connect-mongo');
//update cookies
const cookieParser = require('cookie-parser');

const app = express();


app.use(express.json());
//update cookie
app.use(cookieParser());

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  store: MongoStore.create({mongoUrl:'mongodb://localhost:27017/sessionAuth'}),
  saveUninitialized: false,
  cookie:{
    maxAge: 1000*60*60, //1 hour
    httpOnly: true,
    secure: false,
  },
}));

app.use('/api/auth', authRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  })
  .catch(err => console.error(err));
