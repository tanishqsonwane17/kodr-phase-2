const userModel = require('../models/user.model')
const bcrypt = require ('bcrypt')
const jwt = require('jsonwebtoken')
const Redis = require('ioredis')

// redis-16401.crce206.ap-south-1-1.ec2.redns.redis-cloud.com:16401
const redis = new Redis({
    port : 16401,
    host: 'redis-16401.crce206.ap-south-1-1.ec2.redns.redis-cloud.com',
    password:'QfCkvCgSTrK48yLWB7N8ZZG2MK87Ld1k'
})
redis.on('connect', () => console.log('Connected to Redis'))
async function register(req, res) {
    const { username, password, email, fullName: { firstName, lastName } } = req.body
     const isUserAlreadyExist = await userModel.findOne({
        $or:[
            { username },
            { email }
        ]
     })
     if (isUserAlreadyExist) {
        return res.status(400).send('User already exist')
     }
   
   bcrypt.hash(password, 10, async (err, hash) => {
    if (err) {
        return res.status(500).send('Something went wrong')
    }
    const user = await userModel.create({
        username,
        password: hash,
        email,
        fullName: {
            firstName,
            lastName
        }
    })

    const token = jwt.sign({
        id: user._id
    }, process.env.JWT_SECRET, {
        expiresIn: '1h'
    })
    return res.status(201).send(user)
   })
}

async function  login(req, res) {
    const { username, password, email } = req.body
    const user = await userModel.findOne({
        $or: [
            { username },
            { email }
        ]
    })
    if (!user) {
        return res.status(400).send('invalid credentials')
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password)
    if (!isPasswordMatch) {
        return res.status(400).send('Invalid credentials')
    }
    const token = jwt.sign({
        id: user._id
    }, process.env.JWT_SECRET, {
        expiresIn: '1h'
    })
    return res.status(200).send({ user, token })
}
module.exports = { register, login }