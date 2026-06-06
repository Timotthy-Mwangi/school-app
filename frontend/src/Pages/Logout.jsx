import React, { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/features/authSlice';

const Logout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const hasLoggedOut = useRef(false);

  useEffect(() => {
    if (!hasLoggedOut.current) {
      hasLoggedOut.current = true;
      dispatch(logout());
      navigate('/login', { replace: true });
    }
  }, [dispatch, navigate]);

  return null;
};

export default Logout;
