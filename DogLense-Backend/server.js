require('dotenv').config();

const STATUS_CODES = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
}

const express = require('express');
const multer = require('multer');
const spawn = require('child_process').spawn;
const cors = require('cors');
const app = express();
const port = process.env.PORT || 8080;

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
}));


//tiedostojen varastointi uploads kansioon
//tarkistaa että kansio olemassa ja nimeää tiedoston
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_DIR || "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });


app.post("/upload", upload.single("file"), (req, res) => {
  let output = '';

  if (!req.file) {
    return res.status(STATUS_CODES.BAD_REQUEST).json({ message: "Tiedostoa ei lähetetty." });
  }

  //python skriptin suoritus
  const pythonProcess = spawn(
    process.env.PYHTON_PATH ||'python3',
    [process.env.MODEL_SCRIPT_PATH || '../Model/model_test_for_model_6.py', req.file.path]);

  pythonProcess.stdout.on('data', (data) => {
    output += data.toString();
  });

  pythonProcess.on('close', (code) => {
    console.log(output);

    res.json({
      prediction: output.trim()
    });
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`stderr: ${data}`);
  });
});

//testiajo
//app.post('/image', (req, res) => {
  //  console.log(req)

    //return res.status(STATUS_CODES.OK).json({message: "moi"})
//})

app.listen(port, () => {
    console.log(`Example server listening at http://localhost:${port}`)
})