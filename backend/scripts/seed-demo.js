const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Order = require('../models/Order');
const config = require('../config');
async function main() {
  const password = process.env.DEMO_SEED_PASSWORD;
  if (!password || password.length < 12 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) throw new Error('Supply a local demo password (12+ characters, upper/lowercase and digit).');
  await mongoose.connect(config.mongoUri);
  const email = 'demo.customer@example.invalid';
  const existing = await User.findOne({email});
  if (existing && (existing.role !== 'user' || !(await bcrypt.compare(password, existing.password)))) throw new Error('Existing demo account differs; no overwrite.');
  const user = existing || await User.create({email,name:'CSE363 Demo Customer',password:await bcrypt.hash(password,12),role:'user'});
  for (const sample of [
    {id:'670000000000000000000001',name:'Demo Classic Burger',quantity:2,price:75,status:'pending'},
    {id:'670000000000000000000002',name:'Demo Chicken Burger',quantity:1,price:90,status:'ready'}
  ]) {
    const id = new mongoose.Types.ObjectId(sample.id);
    const prior = await Order.findById(id);
    if (prior && String(prior.userId) !== String(user._id)) throw new Error('Seed ID belongs to another customer; no overwrite.');
    await Order.updateOne({_id:id},{$setOnInsert:{userId:user._id,userEmail:email,items:[{name:sample.name,quantity:sample.quantity,price:sample.price}],total:sample.quantity*sample.price,notes:'CSE363 synthetic demo fixture',status:sample.status}},{upsert:true});
  }
  console.log('Demo customer and two sample orders available; existing orders preserved.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>mongoose.disconnect());
