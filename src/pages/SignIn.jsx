import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import OAuth from '../components/OAuth';
import {useSelector, useDispatch} from "react-redux";
import {
    signInStart, 
    signInSuccess, 
    signInFailure
} from "../features/user/userSlice";


export default function SignIn() {

   const [formData, setFormData] = useState({
    email: '',
    password: "",
  });
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch(); 

  const handleChange = (e) => {
    setFormData({...formData, [e.target.id]: e.target.value});
    // console.log(formData);
  }; 

  const handleSubmit = async (e) => {
    e.preventDefault();
    try{
      dispatch(signInStart());
      const response = await fetch(
        "https://plotpe-mern-project.onrender.com/api/auth/signin",
        {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify(formData),
        }
      );
      const data = await response.json();
      console.log(data);
      if(data.success === false){
        console.log("failure");
        dispatch(signInFailure(data.message))
        return;
      }
      dispatch(signInSuccess(data));
      navigate("/");
    }
    catch(error){
      console.log("catch failure");
      dispatch(signInFailure(data.error));
    }
  }

  return (
    <div className='p-3 max-w-lg mx-auto'>
      <h1 className='text-3xl text-center font-semibold my-7'>Sign In</h1>
      <form onSubmit={handleSubmit}
      className='flex flex-col gap-4'>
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
          {loading ? "Loading...":"sign in"}
        </button>
        <OAuth/>
      </form>

      <div className='flex gap-2 mt-5'>
        <p>Dont have an account?</p>
        <Link to='/sign-up'>
          <span className='text-blue-700'>Sign up</span>
        </Link>
      </div>
      {error && <p className='text-red-500 mt-5'>{error}</p>}
    </div>
  );
}
