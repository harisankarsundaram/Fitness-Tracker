import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { useNavigate, Link } from 'react-router-dom';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [err, setErr] = useState(null);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/auth/signup', { 
        name,
        email,
        password,
        age: age ? Number(age) : undefined,
        height: height ? Number(height) : undefined,
        weight: weight ? Number(weight) : undefined 
      });
      login(res.data);
      navigate('/home');
    } catch (err) {
      setErr(err.response?.data?.error || err.message);
    }
  };

  return (
    <div className="d-flex justify-content-center" style={{ marginTop: "60px" }}>
      <div className="card shadow p-4" style={{ width: "65%", maxWidth: "650px" }}>
        <h2 className="text-center mb-4">Sign Up</h2>

        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input 
              className="form-control" 
              value={name} 
              onChange={e => setName(e.target.value)} 
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Age</label>
            <input 
              type="number" 
              className="form-control" 
              value={age} 
              onChange={e => setAge(e.target.value)} 
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Height (cm)</label>
            <input 
              type="number" 
              className="form-control" 
              value={height} 
              onChange={e => setHeight(e.target.value)} 
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Weight (kg)</label>
            <input 
              type="number" 
              className="form-control" 
              value={weight} 
              onChange={e => setWeight(e.target.value)} 
            />
          </div>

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

          <button className="btn btn-primary w-100">Sign Up</button>

          <div className="text-center mt-3">
            <span>Already Registered?</span>
            <Link to="/login" className="btn btn-link">Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
