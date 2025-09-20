/* eslint-disable prefer-destructuring */
/* eslint-disable no-console */
const dotenv = require('dotenv');

dotenv.config();
const express = require('express');
const morgan = require('morgan');
const mongoose = require('mongoose');
const methodOverride = require('method-override');

const PORT = process.env.PORT || 3000;
const app = express();


// DB Connection
mongoose.connect(process.env.MONGODB_URI);
mongoose.connection.on('connected', () => {
  console.log(`Connected to MongoDB ${mongoose.connection.name}.`);
});

// Models
const Dog = require('./models/dog.js');

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(methodOverride('_method'));
app.use(morgan('dev'));

// Routes
app.get('/', (req, res) => {
  res.render('index.ejs');
});

app.get('/dogs', async (req, res) => {
  const allDogs = await Dog.find();
  res.render('dogs/index.ejs', { dogs: allDogs, msg: req.query.msg });
});

app.get('/dogs/new', (req, res) => {
  res.render('dogs/new.ejs');
});

app.get('/dogs/:dogId/edit', async (req, res) => {
  const dog = await Dog.findById(req.params.dogId);
  res.render('dogs/edit.ejs', { dog });
});

app.get('/dogs/:dogId', async (req, res) => {
  const dog = await Dog.findById(req.params.dogId);
  res.render('dogs/show.ejs', { dog });
});

app.post('/dogs', async (req, res) => {
  req.body.isVaccinated = req.body.isVaccinated === 'on';
  await Dog.create(req.body);
  res.redirect('/dogs');
});

app.delete('/dogs/:dogId', async (req, res) => {
  await Dog.findByIdAndDelete(req.params.dogId);
  res.redirect('/dogs?msg=Record deleted');
});

app.put('/dogs/:dogId', async (req, res) => {
  req.body.isVaccinated = req.body.isVaccinated === 'on';
  await Dog.findByIdAndUpdate(req.params.dogId, req.body);
  res.redirect(`/dogs/${req.params.dogId}`);
});

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});