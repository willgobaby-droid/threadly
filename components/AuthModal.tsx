
import React, { useState } from 'react';
import { useAppContext } from '../contexts/AppContext';

interface AuthModalProps {
  onClose: () => void;
}

export default function AuthModal({ onClose }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, signup } = useAppContext();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    let success = false;
    if (isLogin) {
      success = login(username, password);
      if (!success) setError('Invalid username or password.');
    } else {
      const newUser = signup(username, password);
      if (newUser) {
        success = true;
      } else {
        setError('Username already taken.');
      }
    }
    if (success) onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">&times;</button>
        <div className="flex mb-6 border-b border-gray-200 dark:border-gray-700">
          <button onClick={() => setIsLogin(true)} className={`flex-1 py-2 text-center font-semibold ${isLogin ? 'text-slate-800 dark:text-slate-200 border-b-2 border-slate-800 dark:border-slate-200' : 'text-gray-500'}`}>Log In</button>
          <button onClick={() => setIsLogin(false)} className={`flex-1 py-2 text-center font-semibold ${!isLogin ? 'text-slate-800 dark:text-slate-200 border-b-2 border-slate-800 dark:border-slate-200' : 'text-gray-500'}`}>Sign Up</button>
        </div>
        <h2 className="text-2xl font-bold mb-6 text-center">{isLogin ? 'Welcome back' : 'Create an account'}</h2>
        <form onSubmit={handleSubmit}>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1" htmlFor="username">Username</label>
            <input type="text" id="username" value={username} onChange={e => setUsername(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500" />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1" htmlFor="password">Password</label>
            <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500" />
          </div>
          <button type="submit" className="w-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 font-bold py-2 px-4 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300 transition duration-300">
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
}