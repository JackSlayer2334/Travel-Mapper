import express from "express";
import bodyParser from "body-parser";
import pg from 'pg'



const app = express();
const port = 3000;


//
function toTitleCase (str){
  return str.toLowerCase().split(' ').map(letter => letter.charAt(0).toUpperCase() + letter.slice(1)).join(' ');
}



// Data Base Connection
const db = new pg.Client({
  user : 'postgres',
  host : 'localhost',
  database : 'WebD',
  password : 'JackSlayer',
  port : 5432
})
await db.connect();
console.log("Database Connected successfully!")






// LoadUp Data 
async function getDbData(){
  try{const dData =await db.query("Select * from visitedmap");
  let ans = [];
  dData.rows.forEach(entry => ans.push(entry.code));
  console.log(ans);
  return ans
  } catch(err){
    let ans = []
    console.log("Error in fatching Data")
    return ans;
  }
}

// Add Up Data
async function addData(val){
  try{const addD =await db.query('INSERT into visitedmap(code) Values ($1)',[val])
    console.log("Data Inserted into DB")
    return {success : true ,  error : null}
  } catch(err){
    if(err.code ==='23505'){
      console.log("Duplicate Entry Found!")
      return {success : false ,  error : "Duplicate Entry Found!"}
    }else{
      console.log("Error in inserting Data",err)
      return {success : false ,  error : "Internal DB Error or something"}
    }
    
  }
}

// Get Country Code
async function getCCode(val){
 const ccCode = await db.query(`Select country_code from mapcountries where country_name =$1`,[val])
 
 if(ccCode.rows.length!==0){
  const cccCode = ccCode.rows[0];
   let cCode = cccCode.country_code;
    return cCode;
 }else{
  let cCode = ''
  console.log("NO country Found!")
  return cCode;
 }
}

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));


// GET
app.get("/", async (req, res) => {
  let ans = await getDbData();
  res.render('index.ejs',{
    countries : ans,
    total : ans.length
  })
});

// ADD
app.post('/add',async (req,res)=>{
  
  let newAdd = req.body.country.trim()
  let ans = await getDbData();
  // If NULL
  if(newAdd.length==0){
    return res.redirect('/')
  
  // If 2 CODE
  }else if(newAdd.length == 2){
    newAdd = newAdd.toUpperCase()
    const result = await addData(newAdd);
    if(!result.success){
      return res.render('index.ejs',{
        error : result.error,
        countries : ans ,
        total : ans.length
      })
    }
    return res.redirect('/')
  // If Name
  } else{
    newAdd = toTitleCase(newAdd);
    console.log(newAdd)
    let gotCode =await getCCode(newAdd);
    if(!gotCode){ 
      return res.render('index.ejs',{
        error : 'Enter a Valid Country Name !!',
        countries : ans ,
        total : ans.length
      })
    }else{
    console.log(`Got Code = ${gotCode}`)
    const result = await addData(gotCode);
    if(!result.success){
      return res.render('index.ejs',{
        error : result.error,
        countries : ans ,
        total : ans.length
      })
    }
    return res.redirect('/')
  }
  }
})



// Server Starting Function
async function startServer(){
 // await connectDB();
  app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
}


// Start Server
startServer();


