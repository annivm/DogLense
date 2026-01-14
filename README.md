# DogLense

This is a web application for predicting a dog breed from a photo. This application is made with React, Node js, Express and uses a model made with Python.

## Clone the repository

`git pull https://github.com/annivm/DogLense.git` <br/>
`cd DogLense`

## Create .env file in the DogLense-Frontend and add the following:

### Backend environment variables
PORT=8080 <br/>
CORS_ORIGIN=http://localhost:5173 <br/>
UPLOAD_DIR=uploads/<br/>
PYTHON_PATH=python3<br/>
MODEL_SCRIPT_PATH=../Model/model_test_for_model_6.py<br/>
### Frontend environment variables
VITE_API_URL=http://localhost:8080<br/>

## Navigate to the Frontend folder and run

`npm install`<br/>
and<br/>
`npm run dev`<br/>

## Navigate to the Backend folder and run
 `node server.js`<br/>


## Now the project is running:
http://localhost:5713<br/>

