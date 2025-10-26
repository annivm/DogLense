import { BrowserRouter as Router, Redirect, Route, Switch } from 'react-router-dom';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Result from './pages/Result';
import Header from './components/Header/Header';

import './App.css'

function App() {

  return (
        <Router>
          <Header />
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
