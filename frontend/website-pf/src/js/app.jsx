import React from 'react';
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Button } from 'react-bootstrap';
import { Helmet } from "react-helmet-async";

import AppNavbar from './navbar.jsx';
import AppFooter from './footer.jsx';
import Post from './post.jsx';
import Home from './home.jsx';
import Tags from './tags.jsx';
import Search from './search.jsx';
import CommonPost from './common-post.jsx';

import '../css/app.css';

function HomeRoute() {
  const navigate = useNavigate();
  return <Home history={{ push: navigate }} />;
}

function LocationRoute({ component: Component }) {
  const location = useLocation();
  return <Component location={location} />;
}

function ExternalRedirect({ to }) {
  window.location.href = to;
  return null;
}

class App extends React.Component {



    render() {
      let cookiePolicyNotifcation = this.showCookiePolicy();

      return (
        <div id="wrap" className="wrap">
        <div className="app">
        <Helmet>
            <title>PrestonFrazier.net</title>
        </Helmet>
        <AppNavbar />
          <main id="content" className="content">
          <Routes>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/tags" element={<LocationRoute component={Tags} />} />
            <Route path="/search" element={<LocationRoute component={Search} />} />
            <Route path="/post" element={<LocationRoute component={Post} />} />
            <Route path="/privacypolicy" element={<CommonPost />} />
            <Route path="/sitemap" element={<ExternalRedirect to="/config/sitemap.xml" />} />
            <Route path="/robots" element={<ExternalRedirect to="/config/robots.txt" />} />
            <Route path="*" element={<LocationRoute component={Post} />} />
          </Routes>
          </main>
        </div>
        <br />
        <AppFooter />
        {cookiePolicyNotifcation}
        </div>
      );
    }

    componentDidMount() {
      window.addEventListener('resize', this.handleFooterResize);
      this.handleFooterResize();
      this.showCookiePolicy();
    }

    handleFooterResize() {
      document.getElementById("content").style.paddingBottom = document.getElementById('app-footer').clientHeight+'px';
    }

    showCookiePolicy() {
      if (!localStorage.getItem('cookies-policy-notice-accepted') || localStorage.getItem('cookies-policy-notice-accepted') === 'false') {
        return (
          <div id="cookiePolicyNotification" className="small">
                We use cookies on our website to improve your user experience.
                Click "Accept" if you are ok with this. Please read our&nbsp;
                <a href="/privacypolicy#cookies" className="cookieLink">Privacy Policy</a> for more information.&nbsp;
          <Button size="sm" style={{ backgroundColor: "#343a40", borderColor: "#343a40"}}  onClick={() => this.acceptCookiePolicy('accept')}>Accept</Button>&nbsp;
          <Button size="sm" style={{ backgroundColor: "#343a40", borderColor: "#343a40"}}  onClick={() => this.acceptCookiePolicy('decline')}>Decline</Button>&nbsp;
          </div>
      );
      }
      return;
    }

    acceptCookiePolicy(value) {
      localStorage.setItem('cookies-policy-notice-accepted', true);
      localStorage.setItem('cookie-consent-essential-accepted', true);
      localStorage.setItem('cookie-consent-session-accepted', ((value === 'decline') ? false : true));
      localStorage.setItem('cookie-consent-persistant-accepted', ((value === 'decline') ? false : true));
      document.getElementById('cookiePolicyNotification').style.display = 'none';
    }

}


export default App;
