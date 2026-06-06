require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const staffRoutes = require('./routes/staffRoutes')
const authRoutes = require('./routes/authRoutes')
const studentRoutes = require('./routes/studentRoutes')
const feesRoutes = require('./routes/feesRoutes')
const libraryRoutes = require('./routes/libraryRoutes')
const attendanceRoutes = require('./routes/attendanceRoutes')
const gradeRoutes = require('./routes/gradeRoutes')
const noticeRoutes = require('./routes/noticeRoutes')
const reportRoutes = require('./routes/reportRoutes')
const inventoryRoutes = require('./routes/inventoryRoutes')
const expensesRoutes = require('./routes/expensesRoutes')
const eventsRoutes = require('./routes/eventsRoutes')
const timetableRoutes = require('./routes/timetableRoutes')
const dataRoutes = require('./routes/dataRoutes')

const cors = require('cors');
var corsOptions = {
    "origin": "*",
    "methods": "GET,HEAD,PUT,PATCH,POST,DELETE",
    "preflightContinue": false,
    "optionsSuccessStatus": 204
  }
  
const app = express()
app.use(cors(corsOptions))
app.use(express.json())

app.get('/', (req, res) => {
    res.send("School Management API")
})

app.use('/api/auth', authRoutes)
app.use('/api/staff', staffRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/fees', feesRoutes)
app.use('/api/library', libraryRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/grades', gradeRoutes)
app.use('/api/notices', noticeRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/inventory', inventoryRoutes)
app.use('/api/expenses', expensesRoutes)
app.use('/api/events', eventsRoutes)
app.use('/api/timetable', timetableRoutes)
app.use('/api/data', dataRoutes)

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    app.listen(process.env.PORT, () => 
        console.log('Connected to DB & listening on port', process.env.PORT)    
    )
})
.catch((error) => 
    console.log(error)
)
