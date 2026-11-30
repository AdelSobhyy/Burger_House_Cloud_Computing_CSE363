const database = db.getSiblingDB('burgerhouse');
const username = process.env.MONGO_APP_USER;
const password = process.env.MONGO_APP_PASSWORD;
if (!username || !password || username === process.env.MONGO_INITDB_ROOT_USERNAME) throw new Error('Separate app account required');
const roles = [{role:'readWrite',db:'burgerhouse'}];
if (database.getUser(username)) database.updateUser(username,{pwd:password,roles});
else database.createUser({user:username,pwd:password,roles});
print('Scoped application account configured.');
