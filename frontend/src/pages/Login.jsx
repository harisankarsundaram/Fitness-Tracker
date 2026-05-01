import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState(null);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/auth/login', { email, password });
      login(res.data);
      navigate('/home');
    } catch (err) {
      setErr(err.response?.data?.error || err.message);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "80vh" }}>
      <div className="card shadow p-4" style={{ width: "70%", maxWidth: "600px" }}>
        <h2 className="text-center mb-4">Login</h2>

        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input 
              className="form-control" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
            />
          </div>

          {err && <div className="alert alert-danger">{err}</div>}

          <button className="btn btn-primary w-100">Login</button>

          <div className="text-center mt-3">
            <span>Not Registered Yet?</span>
            <Link to="/signup" className="btn btn-link">Sign Up</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
