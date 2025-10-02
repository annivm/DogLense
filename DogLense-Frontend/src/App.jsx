import { BrowserRouter as Router, Redirect, Route, Switch } from 'react-router-dom';
import Home from './Dogs/pages/Home';
import Upload from './Dogs/pages/Upload';
import Result from './Dogs/pages/Result';

import './App.css'

function App() {

  return (
        <Router>
          <Switch>
            <Route path="/" exact>
              <Home />
            </Route>
            <Route path="/dogs/upload" exact>
              <Upload />
            </Route>
            <Route path="/dogs/result" exact>
              <Result />
            </Route>
            <Redirect to="/" />
          </Switch>
        </Router>

  )
};

export default App;
