const mongoose = require('mongoose');
const uri = "mongodb://leandro:leandro08122003@ac-ey5kcvb-shard-00-00.pgsxakb.mongodb.net:27017,ac-ey5kcvb-shard-00-01.pgsxakb.mongodb.net:27017,ac-ey5kcvb-shard-00-02.pgsxakb.mongodb.net:27017/kinetic?ssl=true&authSource=admin&retryWrites=true&w=majority";

async function run() {
  try {
    await mongoose.connect(uri);
    console.log("SUCCESS");
    process.exit(0);
  } catch (err) {
    console.error("FAIL", err.message);
    process.exit(1);
  }
}
run();
