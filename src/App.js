import React from "react";
import Home from "./pages/Home";
import Download from "./pages/Download";
import ShareCart from "./pages/ShareCart.js";

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/download" element={<Download />} />

        {/* IMPORTANT: catch share links */}
        <Route path="/share/cart/:cartId" element={<ShareCart />} />
      </Routes>
    </Router>
  );
}

export default App;