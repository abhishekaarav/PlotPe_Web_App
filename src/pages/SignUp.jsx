import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import OAuth from '../components/OAuth';

export default function SignUp() {
  const [formData, setFormData] = useState({
    username: "",
    email: '',
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({...formData, [e.target.id]: e.target.value});
    // console.log(formData);
  }; 

  const handleSubmit = async (e) => {
    e.preventDefault();
    try{
      setLoading(true);
      const response = await fetch(
        "https://plotpe-mern-project.onrender.com/api/auth/signup",
        {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify(formData),
        }
      );
      const data = await response.json();
      console.log(data);
      if(data.success === false){
        setError(data.message);
      }
      else{
        setError(null);
        navigate("/sign-in");

      }
    }
    catch(error){
      console.log(error);
    }
    finally{
      setLoading(false);
    }
  }

  return (
    <div className='p-3 max-w-lg mx-auto'>
      <h1 className='text-3xl text-center font-semibold my-7'>Sign Up</h1>
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <input 
        type='text'
        className='border border-slate-200 p-3 rounded-lg bg-white'
        placeholder='username'
        value={formData.username}
        onChange={handleChange}
        id='username'
        />
        <input 
        type='email'
        className='border border-slate-200 p-3 rounded-lg bg-white'
        placeholder='email'
        value={formData.email}
        onChange={handleChange}
        id='email'
        />
        <input 
        type='password' 
        className='border border-slate-200 p-3 rounded-lg bg-white'
        placeholder='password'
        value={formData.password}
        onChange={handleChange}
        id='password'
        />
        <button 
        disabled={loading}
        className='bg-slate-700 text-white p-3 rounded-lg uppercase hover:opacity-95 disabled:opacity-80'>
          {loading ? "Loading...":"sign up"}
        </button>
        <OAuth/>
      </form>
      <div className='flex gap-2 mt-5'>
        <p>Have have an account?</p>
        <Link to='sign-in'>
          <span className='text-blue-700'>Sign in</span>
        </Link>
      </div>
      {error && <p className='text-red-500 mt-5'>{error}</p>}
    </div>
  );
}
