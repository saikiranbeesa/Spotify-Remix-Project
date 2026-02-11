import {Switch, Route} from 'react-router-dom'

import Login from './components/Login'
import Home from './components/Home'
import ProtectedRoute from './components/ProtectedRoute'
import PlaylistDetails from './components/PlaylistDetails'
import AlbumDetails from './components/AlbumDetails'
import NotFound from './components/NotFound'

import CategoryPlaylists from './components/CategoryPlaylists'

const App = () => (
  <Switch>
    <Route exact path="/login" component={Login} />

    <ProtectedRoute exact path="/" component={Home} />
    <ProtectedRoute exact path="/playlist/:id" component={PlaylistDetails} />
    <ProtectedRoute exact path="/album/:id" component={AlbumDetails} />
    <ProtectedRoute
      exact
      path="/category/:id/playlists"
      component={CategoryPlaylists}
    />

    <Route component={NotFound} />
  </Switch>
)

export default App

/*
      

      <Route component={NotFound} />
*/
