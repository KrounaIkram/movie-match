// src/App.tsx
import React from 'react';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/Home';
import Admin from './pages/Admin';

// Auth
import { AuthProvider } from './auth/AuthContext'; // Chemin à adapter

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import Favorites from './pages/Favorites';
import Match from './pages/Match';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <AuthProvider> {/* ENTROURE TOUT ICI */}
      <IonReactRouter>
        <IonRouterOutlet>
          <Route exact path="/login" component={Login} />
          <Route exact path="/register" component={Register} />
          <Route exact path="/home" component={Home} />
          <Route exact path="/admin" component={Admin} />
          <Route exact path="/favorites" component={Favorites} />
          <Route exact path="/match" component={Match} />

          <Route exact path="/">
            <Redirect to="/login" />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </AuthProvider>
  </IonApp>
);

export default App;