const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const userModel=require('../models/user.model');
const bcrypt=require('bcrypt');
const jwt = require('jsonwebtoken');


router.get('/register', (req, res) => {
    res.render('register');
});

router.post(
    '/register',
    [
        body('email').trim().isEmail().withMessage('Enter a valid email').isLength({ min: 10}),
        body('password').trim().isLength({ min: 5 }).withMessage('Password must be at least 5 characters'),
        body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            
            return res.status(400).json({ errors: errors.array() });
        }

        const{email,username,password}=req.body;
        const hashPassword=await bcrypt.hash(password,10)
        const newUser= await userModel.create({
            email,
            username,
            password:hashPassword
            
        })
        res.json(newUser)
    }
);
router.get('/login', (req, res) => {
    res.render('login');
});
router.post(
  '/login',
  [
    body('username')
      .trim()
      .isLength({ min: 3 })
      .withMessage('Username must be at least 3 characters'),

    body('password')
      .trim()
      .isLength({ min: 5 })
      .withMessage('Password must be at least 5 characters'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { username, password } = req.body;

      const user = await userModel.findOne({ username });
      if (!user) {
        return res.status(400).json({
          message: 'Username or password is incorrect',
        });
      }


      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({
          message: 'Username or password is incorrect',
        });
      }

      const token = jwt.sign(
        {
          userId: user._id,
          email: user.email,
          username: user.username,
        },
        process.env.JWT_SECRET,
        );


        res.cookie('token',token)
        res.send('loggedin')
        
      
      
      return res.status(200).json({
        message: 'Login successful',
        token,
      });

    } catch (err) {
      return res.status(500).json({
        message: 'Server error',
        error: err.message,
      });
    }
    
  }
);

module.exports = router;
