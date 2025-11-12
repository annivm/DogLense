const STATUS_CODES = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
}

const express = require('express')
const multer = require('multer')
const spawn = require('child_process').spawn;

const app = express()

const port = 8080;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // varmistaa että kansio on olemassa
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


  const pythonProcess = spawn('python3', ['test.py', req.file.path]);

  pythonProcess.stdout.on('data', (data) => {
    output += data.toString();
  });

  pythonProcess.on('close', (code) => {
    console.log(output);

    res.json({
      prediction: output.trim()
    });
  });
});

app.post('/image', (req, res) => {
    console.log(req)

    return res.status(STATUS_CODES.OK).json({message: "moi"})
})

app.listen(port, () => {
    console.log(`Example server listening at http://localhost:${port}`)
})